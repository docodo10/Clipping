--[[
	LiveOps · game module for the Discord bot
	Promo codes, live events and in-game reports, run from Discord.

	Install (once):
	  1. In Roblox Studio, add a Script to ServerScriptService and paste this file into it.
	  2. Game Settings › Security: turn on "Allow HTTP Requests".
	  3. Publish. /setup in Discord shows the module as connected when a server starts.

	Players redeem codes with "/code XMAS" in chat and report with "/report PlayerName reason".

	Also run from Discord: /announce (message on every screen), /kick, /restart (players move to fresh servers
	on the latest version), /config (live values, see below), /servers and /errors (this module reports them).

	Hooks for your own scripts (optional):
	  Server
	    ReplicatedStorage.LiveOps:GetAttribute("event_double_xp")            -- end time (unix) while Double XP is live, nil otherwise
	    ServerStorage.LiveOps.EventStarted.Event:Connect(function(event) end)  -- event.kind, event.name, event.endsAt
	    ServerStorage.LiveOps.EventEnded.Event:Connect(function(event) end)
	    ServerStorage.LiveOps.GrantReward.Event:Connect(function(player, reward) end)  -- reward.amount, reward.item, reward.text, reward.code
	    ServerStorage.LiveOps.Redeem:Invoke(player, "XMAS")                   --> ok, message
	    ServerStorage.LiveOps.Report:Invoke(reporter, "PlayerName", "Exploiting", "optional comment")  --> ok, message
	    ReplicatedStorage.LiveOps.Config:GetAttribute("xp_multiplier")       -- live config set with /config, nil if not set
	    ReplicatedStorage.LiveOps.Config:GetAttributeChangedSignal("xp_multiplier"):Connect(function() end)
	  Client (your own Codes menu)
	    ReplicatedStorage.LiveOps.Redeem:InvokeServer("XMAS")                 --> ok, message
]]

local CONFIG = {
	endpoint = "{{ENDPOINT}}",
	-- Private key of your Discord server. This Script runs on the server only: players never receive it.
	token = "{{TOKEN}}",

	-- Rewards: "500 gems" adds 500 to leaderstats.Gems by default.
	-- If your currency lives elsewhere, connect to ServerStorage.LiveOps.GrantReward and set customRewards = true.
	useLeaderstats = true,
	customRewards = false,

	chatCommands = true, -- "/code" and "/report" in the chat
	toasts = true, -- short messages at the top of the screen
	heartbeat = true, -- tell the bot this server is up, once a minute (/servers)
	errorReports = true, -- send script errors to the bot (/errors)
}

local Players = game:GetService("Players")
local HttpService = game:GetService("HttpService")
local DataStoreService = game:GetService("DataStoreService")
local MessagingService = game:GetService("MessagingService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local ScriptContext = game:GetService("ScriptContext")
local TeleportService = game:GetService("TeleportService")
local TextChatService = game:GetService("TextChatService")
local TextService = game:GetService("TextService")
local TweenService = game:GetService("TweenService")

-- Names shared with the bot (Open Cloud writes these stores and topics).
local codesStore = DataStoreService:GetDataStore("LiveOps_Codes")
local usesStore = DataStoreService:GetDataStore("LiveOps_CodeUses")
local redeemedStore = DataStoreService:GetDataStore("LiveOps_Redeemed")
local eventsStore = DataStoreService:GetDataStore("LiveOps_Events")
local configStore = DataStoreService:GetDataStore("LiveOps_Config")
local TOPIC_CODES = "liveops.codes"
local TOPIC_EVENTS = "liveops.events"
local TOPIC_CONTROL = "liveops.control"

local fresh = Instance.new("DataStoreGetOptions")
fresh.UseCache = false

local TEXT = {
	redeemed = "Code %s redeemed: %s",
	invalid = "This code doesn't exist.",
	expired = "This code has expired.",
	already = "You already used this code.",
	notset = "This reward isn't available yet.",
	reportOff = "Reports aren't turned on in this game yet.",
	slow = "Slow down a little.",
	busy = "Try again in a moment.",
	live = "%s is live!",
	reported = "Thanks, your report was sent to the team.",
	reportUsage = "Type /report PlayerName reason",
	reportUnknown = "No player with that name.",
	reportSelf = "You can't report yourself.",
	reportWait = "Wait a minute before sending another report.",
	restarting = "This server restarts in %d seconds for an update. You'll be back in a moment.",
	kicked = "You were removed from this server by the team.",
}

local function say(key: string, ...): string
	return string.format(TEXT[key] or key, ...)
end

local function make(className: string, name: string, parent: Instance): any
	local object = Instance.new(className)
	object.Name = name
	object.Parent = parent
	return object
end

-- Public hooks -------------------------------------------------------------------------------
local publicFolder = make("Folder", "LiveOps", ReplicatedStorage)
local serverFolder = make("Folder", "LiveOps", ServerStorage)
local GrantReward = make("BindableEvent", "GrantReward", serverFolder)
local EventStarted = make("BindableEvent", "EventStarted", serverFolder)
local EventEnded = make("BindableEvent", "EventEnded", serverFolder)
local RedeemFunction = make("BindableFunction", "Redeem", serverFolder)
local ReportFunction = make("BindableFunction", "Report", serverFolder)
local RedeemRemote = make("RemoteFunction", "Redeem", publicFolder)
local configFolder = make("Configuration", "Config", publicFolder)

-- Toasts -------------------------------------------------------------------------------------
local TONES = {
	ok = Color3.fromRGB(35, 165, 90),
	info = Color3.fromRGB(47, 124, 246),
	warn = Color3.fromRGB(240, 160, 32),
}

local function toast(player: Player, message: string, tone: string?)
	if not CONFIG.toasts then
		return
	end
	local gui = player:FindFirstChildOfClass("PlayerGui")
	if not gui then
		return
	end
	local previous = gui:FindFirstChild("LiveOpsToast")
	if previous then
		previous:Destroy()
	end
	local screen = Instance.new("ScreenGui")
	screen.Name = "LiveOpsToast"
	screen.ResetOnSpawn = false
	screen.DisplayOrder = 100

	local card = Instance.new("Frame")
	card.AnchorPoint = Vector2.new(0.5, 0)
	card.Position = UDim2.new(0.5, 0, 0, -64)
	card.Size = UDim2.fromOffset(0, 44)
	card.AutomaticSize = Enum.AutomaticSize.X
	card.BackgroundColor3 = Color3.fromRGB(16, 18, 26)
	card.BackgroundTransparency = 0.06
	card.Parent = screen

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 14)
	corner.Parent = card
	local stroke = Instance.new("UIStroke")
	stroke.Color = TONES[tone or "info"] or TONES.info
	stroke.Thickness = 1.5
	stroke.Transparency = 0.2
	stroke.Parent = card
	local padding = Instance.new("UIPadding")
	padding.PaddingLeft = UDim.new(0, 18)
	padding.PaddingRight = UDim.new(0, 18)
	padding.Parent = card

	local label = Instance.new("TextLabel")
	label.BackgroundTransparency = 1
	label.Size = UDim2.fromScale(0, 1)
	label.AutomaticSize = Enum.AutomaticSize.X
	label.FontFace = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.Bold)
	label.TextSize = 18
	label.TextColor3 = Color3.fromRGB(244, 246, 251)
	label.Text = message
	label.Parent = card

	screen.Parent = gui
	TweenService:Create(card, TweenInfo.new(0.35, Enum.EasingStyle.Quint, Enum.EasingDirection.Out), {
		Position = UDim2.new(0.5, 0, 0, 18),
	}):Play()
	task.delay(4.5, function()
		if not screen.Parent then
			return
		end
		local out = TweenService:Create(card, TweenInfo.new(0.3, Enum.EasingStyle.Quint, Enum.EasingDirection.In), {
			Position = UDim2.new(0.5, 0, 0, -64),
		})
		out:Play()
		out.Completed:Wait()
		screen:Destroy()
	end)
end

-- Rate limits --------------------------------------------------------------------------------
local lastRedeem: { [number]: number } = {}
local lastReport: { [number]: number } = {}

local function tooFast(map: { [number]: number }, userId: number, gap: number): boolean
	local now = os.clock()
	if map[userId] and now - map[userId] < gap then
		return true
	end
	map[userId] = now
	return false
end

Players.PlayerRemoving:Connect(function(player)
	lastRedeem[player.UserId] = nil
	lastReport[player.UserId] = nil
end)

-- Codes --------------------------------------------------------------------------------------
local codeCache: { [string]: { entry: any, at: number } } = {}

local function readCode(code: string): (any, string?)
	local hit = codeCache[code]
	if hit and os.clock() - hit.at < 30 then
		return hit.entry, nil
	end
	local ok, entry = pcall(codesStore.GetAsync, codesStore, code, fresh)
	if not ok then
		return nil, "busy"
	end
	codeCache[code] = { entry = entry, at = os.clock() }
	return entry, nil
end

-- "gems" matches leaderstats.Gems (and "gem" / "gems" either way).
local function findStat(player: Player, item: any): (IntValue | NumberValue)?
	local stats = player:FindFirstChild("leaderstats")
	if not stats or type(item) ~= "string" then
		return nil
	end
	local want = string.lower(item)
	for _, value in stats:GetChildren() do
		if value:IsA("IntValue") or value:IsA("NumberValue") then
			local name = string.lower(value.Name)
			if name == want or name .. "s" == want or name == want .. "s" then
				return value
			end
		end
	end
	return nil
end

local function redeem(player: Player, raw: any): (boolean, string)
	if type(raw) ~= "string" then
		return false, "invalid"
	end
	local code = string.upper((string.gsub(raw, "%s", "")))
	if #code < 3 or #code > 20 or not string.match(code, "^[%w_%-]+$") then
		return false, "invalid"
	end
	if tooFast(lastRedeem, player.UserId, 2) then
		return false, "slow"
	end
	local entry, problem = readCode(code)
	if problem then
		return false, problem
	end
	if type(entry) ~= "table" or entry.active ~= true then
		return false, "invalid"
	end
	if type(entry.expiresAt) == "number" and os.time() >= entry.expiresAt then
		return false, "expired"
	end
	local amount = tonumber(entry.amount) or 1
	local stat = if CONFIG.useLeaderstats then findStat(player, entry.item) else nil
	if not stat and not CONFIG.customRewards then
		return false, "notset"
	end

	-- Once per player. The id changes when a code is created again, so next year's XMAS works again.
	local already = false
	local saved = pcall(function()
		redeemedStore:UpdateAsync(tostring(player.UserId), function(old)
			local list = if type(old) == "table" then old else {}
			if list[code] == entry.id then
				already = true
				return nil
			end
			list[code] = entry.id
			return list
		end)
	end)
	if not saved then
		return false, "busy"
	end
	if already then
		return false, "already"
	end

	if stat then
		stat.Value += amount
	end
	GrantReward:Fire(player, { code = code, amount = amount, item = entry.item, text = entry.text })
	task.spawn(pcall, usesStore.IncrementAsync, usesStore, code, 1)
	return true, tostring(entry.text or code)
end

local function redeemWithMessage(player: Player, raw: any): (boolean, string)
	local ok, result = redeem(player, raw)
	if ok then
		return true, say("redeemed", string.upper((string.gsub(tostring(raw), "%s", ""))), result)
	end
	return false, say(result)
end

RedeemFunction.OnInvoke = function(player, code)
	if typeof(player) ~= "Instance" or not player:IsA("Player") then
		return false, "invalid player"
	end
	return redeemWithMessage(player, code)
end
RedeemRemote.OnServerInvoke = redeemWithMessage

-- Live events ----------------------------------------------------------------------------------
-- The bot writes the schedule; each server switches events on and off by itself at the right time.
local schedule: { any } = {}
local active: { [string]: any } = {}

local function attributeName(kind: any): string
	local name = string.gsub(string.lower(tostring(kind)), "[^%w]", "_")
	return "event_" .. name
end

local function refreshSchedule()
	local ok, value = pcall(eventsStore.GetAsync, eventsStore, "schedule", fresh)
	if ok then
		schedule = if type(value) == "table" and type(value.events) == "table" then value.events else {}
	end
end

local function tickEvents()
	local now = os.time()
	local live = {}
	for _, event in schedule do
		if
			type(event) == "table"
			and type(event.id) == "string"
			and type(event.startsAt) == "number"
			and type(event.endsAt) == "number"
			and event.startsAt <= now
			and now < event.endsAt
		then
			live[event.id] = event
		end
	end
	for id, event in live do
		if not active[id] then
			active[id] = event
			publicFolder:SetAttribute(attributeName(event.kind), event.endsAt)
			EventStarted:Fire(event)
			for _, player in Players:GetPlayers() do
				toast(player, say("live", tostring(event.name)), "info")
			end
		end
	end
	for id, event in active do
		if not live[id] then
			active[id] = nil
			local sameKind = false
			for _, other in live do
				if other.kind == event.kind then
					sameKind = true
				end
			end
			if not sameKind then
				publicFolder:SetAttribute(attributeName(event.kind), nil)
			end
			EventEnded:Fire(event)
		end
	end
end

Players.PlayerAdded:Connect(function(player)
	task.delay(6, function()
		if not player.Parent then
			return
		end
		for _, event in active do
			toast(player, say("live", tostring(event.name)), "info")
		end
	end)
end)

-- Reports ------------------------------------------------------------------------------------
-- Without a bot address (the bot isn't hosted yet), codes, events, announcements, kicks, restarts and live config still
-- work: they go through Roblox Open Cloud. Only what the game sends to the bot is off: reports, /servers, /errors.
local online = string.match(CONFIG.endpoint, "^https?://") ~= nil

local function post(path: string, body: { [string]: any }): (boolean, any)
	if not online then
		return false, "module not configured"
	end
	local ok, response = pcall(HttpService.RequestAsync, HttpService, {
		Url = CONFIG.endpoint .. path,
		Method = "POST",
		Headers = { ["Content-Type"] = "application/json", Authorization = "Bearer " .. CONFIG.token },
		Body = HttpService:JSONEncode(body),
	})
	if not ok then
		return false, response
	end
	return response.Success, response.StatusCode
end

local function filtered(text: any, fromUserId: number): string?
	if type(text) ~= "string" or text == "" then
		return nil
	end
	local ok, result = pcall(function()
		return TextService:FilterStringAsync(string.sub(text, 1, 400), fromUserId):GetNonChatStringForBroadcastAsync()
	end)
	return if ok then result else nil
end

-- Name (exact, display name, or the start of a name in this server), user ID, or Player.
local function findPlayer(target: any): (number?, string?)
	if typeof(target) == "Instance" and target:IsA("Player") then
		return target.UserId, target.Name
	end
	if type(target) == "number" then
		local ok, name = pcall(Players.GetNameFromUserIdAsync, Players, target)
		if ok then
			return target, name
		end
		return nil, nil
	end
	if type(target) ~= "string" or target == "" then
		return nil, nil
	end
	local want = string.lower(target)
	local prefix: Player? = nil
	local several = false
	for _, player in Players:GetPlayers() do
		local name = string.lower(player.Name)
		if name == want or string.lower(player.DisplayName) == want then
			return player.UserId, player.Name
		end
		if string.sub(name, 1, #want) == want then
			several = prefix ~= nil
			prefix = player
		end
	end
	if prefix and not several then
		return prefix.UserId, prefix.Name
	end
	local ok, id = pcall(Players.GetUserIdFromNameAsync, Players, target)
	if ok and id then
		local named, name = pcall(Players.GetNameFromUserIdAsync, Players, id)
		return id, if named then name else target
	end
	return nil, nil
end

local function report(reporter: Player, target: any, reason: any, comment: any): (boolean, string)
	local targetId, targetName = findPlayer(target)
	if not targetId then
		return false, "reportUnknown"
	end
	if targetId == reporter.UserId then
		return false, "reportSelf"
	end
	if not online then
		return false, "reportOff"
	end
	if tooFast(lastReport, reporter.UserId, 60) then
		return false, "reportWait"
	end
	local sent = post("/v1/report", {
		reporterId = reporter.UserId,
		reporterName = reporter.Name,
		reportedId = targetId,
		reportedName = targetName,
		reason = filtered(string.sub(tostring(reason or ""), 1, 60), reporter.UserId) or "Other",
		comment = filtered(comment, reporter.UserId),
		placeId = game.PlaceId,
		jobId = game.JobId,
	})
	if not sent then
		lastReport[reporter.UserId] = nil
		return false, "busy"
	end
	return true, "reported"
end

ReportFunction.OnInvoke = function(reporter, target, reason, comment)
	if typeof(reporter) ~= "Instance" or not reporter:IsA("Player") then
		return false, "invalid reporter"
	end
	local ok, key = report(reporter, target, reason, comment)
	return ok, say(key)
end

-- Chat commands --------------------------------------------------------------------------------
local function onCode(player: Player, message: string)
	local code = string.match(message, "^%S+%s+(%S+)")
	if not code then
		return
	end
	local ok, text = redeemWithMessage(player, code)
	toast(player, text, if ok then "ok" else "warn")
end

local function onReport(player: Player, message: string)
	local name, rest = string.match(message, "^%S+%s+(%S+)%s*(.*)$")
	if not name then
		toast(player, say("reportUsage"), "warn")
		return
	end
	local reason = if rest ~= "" then string.sub(rest, 1, 60) else nil
	local comment = if #rest > 60 then rest else nil
	local ok, key = report(player, name, reason, comment)
	toast(player, say(key), if ok then "ok" else "warn")
end

if CONFIG.chatCommands then
	if TextChatService.ChatVersion == Enum.ChatVersion.TextChatService then
		local parent = TextChatService:FindFirstChild("TextChatCommands") or TextChatService
		for alias, handler in { code = onCode, report = onReport } do
			local command = Instance.new("TextChatCommand")
			command.Name = "LiveOps_" .. alias
			command.PrimaryAlias = "/" .. alias
			command.Parent = parent
			command.Triggered:Connect(function(source, message)
				local player = Players:GetPlayerByUserId(source.UserId)
				if player then
					handler(player, message)
				end
			end)
		end
	else
		local function listen(player: Player)
			player.Chatted:Connect(function(message)
				local head = string.lower(string.match(message, "^(%S+)") or "")
				if head == "/code" then
					onCode(player, message)
				elseif head == "/report" then
					onReport(player, message)
				end
			end)
		end
		Players.PlayerAdded:Connect(listen)
		for _, player in Players:GetPlayers() do
			listen(player)
		end
	end
end

-- Live config --------------------------------------------------------------------------------
-- Values set with /config become attributes of ReplicatedStorage.LiveOps.Config (numbers, booleans, strings).
-- They are yours to read: nothing here shows them to players. Filter a string yourself before you display it.
local function refreshConfig()
	local ok, value = pcall(configStore.GetAsync, configStore, "values", fresh)
	if not ok then
		return
	end
	local values = if type(value) == "table" and type(value.values) == "table" then value.values else {}
	for name in configFolder:GetAttributes() do
		if values[name] == nil then
			configFolder:SetAttribute(name, nil)
		end
	end
	for name, v in values do
		local kind = type(v)
		if type(name) == "string" and string.match(name, "^[a-z][a-z0-9_]*$") and (kind == "number" or kind == "boolean" or kind == "string") then
			configFolder:SetAttribute(name, v)
		end
	end
end

-- Announcements, kicks, restarts -------------------------------------------------------------
-- Text typed in Discord is filtered by Roblox for each player before it is shown.
local function filteredFor(player: Player, text: any): string?
	if type(text) ~= "string" or text == "" then
		return nil
	end
	local ok, result = pcall(function()
		return TextService:FilterStringAsync(text, player.UserId):GetNonChatStringForUserAsync(player.UserId)
	end)
	return if ok and type(result) == "string" and result ~= "" then result else nil
end

local function announce(text: any)
	for _, player in Players:GetPlayers() do
		task.spawn(function()
			local shown = filteredFor(player, text)
			if shown then
				toast(player, shown, "info")
			end
		end)
	end
end

local function kick(userId: any, reason: any)
	if type(userId) ~= "number" then
		return
	end
	local player = Players:GetPlayerByUserId(userId)
	if player then
		player:Kick(filteredFor(player, reason) or say("kicked"))
	end
end

-- Soft restart: everyone goes to a reserved server for a few seconds, then back to the game.
-- By then this server has closed, so players land in fresh servers running the latest version.
local RESTART_DELAY = 10
local restarting = false

local function restart()
	if restarting then
		return
	end
	restarting = true
	for _, player in Players:GetPlayers() do
		toast(player, say("restarting", RESTART_DELAY), "warn")
	end
	task.wait(RESTART_DELAY)
	local ok, accessCode = pcall(TeleportService.ReserveServer, TeleportService, game.PlaceId)
	if not ok then
		restarting = false
		warn("[LiveOps] Restart failed: could not reserve a server.", accessCode)
		return
	end
	local options = Instance.new("TeleportOptions")
	options.ReservedServerAccessCode = accessCode
	options:SetTeleportData({ liveOpsRestart = true })
	local function send(list: { Player })
		if #list > 0 then
			pcall(TeleportService.TeleportAsync, TeleportService, game.PlaceId, list, options)
		end
	end
	send(Players:GetPlayers())
	Players.PlayerAdded:Connect(function(player)
		send({ player })
	end)
end

-- In the reserved server: players who arrived from a restart go straight back to a public server.
local function returnFromRestart(player: Player)
	local data = player:GetJoinData().TeleportData
	if type(data) == "table" and data.liveOpsRestart == true then
		task.wait(5)
		if player.Parent then
			pcall(TeleportService.TeleportAsync, TeleportService, game.PlaceId, { player })
		end
	end
end
if game.PrivateServerId ~= "" and game.PrivateServerOwnerId == 0 then
	Players.PlayerAdded:Connect(function(player)
		task.spawn(returnFromRestart, player)
	end)
	for _, player in Players:GetPlayers() do
		task.spawn(returnFromRestart, player)
	end
end

local function onControl(data: any)
	if type(data) ~= "table" then
		return
	end
	if data.t == "announce" then
		announce(data.text)
	elseif data.t == "kick" then
		kick(data.userId, data.reason)
	elseif data.t == "config" then
		refreshConfig()
	elseif data.t == "restart" then
		local outdated = type(data.version) == "number" and game.PlaceVersion < data.version
		if data.scope == "all" or outdated then
			restart()
		end
	end
end

-- Live updates from Discord ------------------------------------------------------------------
local function decode(data: any): any
	if type(data) == "table" then
		return data
	end
	if type(data) ~= "string" then
		return nil
	end
	local ok, value = pcall(HttpService.JSONDecode, HttpService, data)
	return if ok then value else nil
end

task.spawn(function()
	pcall(MessagingService.SubscribeAsync, MessagingService, TOPIC_EVENTS, function()
		refreshSchedule()
		tickEvents()
	end)
	pcall(MessagingService.SubscribeAsync, MessagingService, TOPIC_CODES, function(message)
		local data = decode(message.Data)
		if type(data) == "table" and type(data.code) == "string" then
			codeCache[string.upper(data.code)] = nil
		end
	end)
	pcall(MessagingService.SubscribeAsync, MessagingService, TOPIC_CONTROL, function(message)
		onControl(decode(message.Data))
	end)
end)

-- Every 5 seconds: switch events on and off. Every minute: read the schedule again (in case a message was lost).
task.spawn(function()
	while true do
		refreshSchedule()
		refreshConfig()
		for _ = 1, 12 do
			tickEvents()
			task.wait(5)
		end
	end
end)

-- Tell the bot this server is up (marks the module as installed in /setup).
if online then
	task.spawn(function()
		local ok, status = post("/v1/hello", { placeId = game.PlaceId, placeVersion = game.PlaceVersion, jobId = game.JobId })
		if not ok then
			if status == 401 then
				warn("[LiveOps] The bot refused this module's key. Download the module again from /setup.")
			else
				warn("[LiveOps] Can't reach the bot. Check Game Settings › Security › Allow HTTP Requests.", status)
			end
		end
	end)
else
	print("[LiveOps] Running without a bot address: codes, events, announcements, kicks, restarts and live config work."
		.. " Reports, /servers and /errors turn on once the bot is hosted: get the module again from /setup then.")
end

-- Heartbeat: this server, its players and its version, once a minute (/servers and /restart).
if CONFIG.heartbeat and online then
	local startedAt = os.time()
	local function beat(closing: boolean?)
		post("/v1/heartbeat", {
			jobId = game.JobId,
			placeId = game.PlaceId,
			placeVersion = game.PlaceVersion,
			players = #Players:GetPlayers(),
			maxPlayers = Players.MaxPlayers,
			uptime = os.time() - startedAt,
			closing = closing,
		})
	end
	task.spawn(function()
		while true do
			task.wait(60)
			beat()
		end
	end)
	game:BindToClose(function()
		beat(true)
	end)
end

-- Script errors: grouped by message, sent every 30 seconds, five groups at most (/errors).
if CONFIG.errorReports and online then
	local pending: { [string]: { message: string, script: string, trace: string, count: number } } = {}
	local waiting = 0
	ScriptContext.Error:Connect(function(message, trace, source)
		if source == script then
			return
		end
		local name = if source then source:GetFullName() else "?"
		local key = name .. "\n" .. message
		local entry = pending[key]
		if entry then
			entry.count += 1
		elseif waiting < 5 then
			waiting += 1
			pending[key] = { message = string.sub(message, 1, 300), script = string.sub(name, 1, 120), trace = string.sub(trace, 1, 1200), count = 1 }
		end
	end)
	task.spawn(function()
		while true do
			task.wait(30)
			if waiting > 0 then
				local items = {}
				for _, entry in pending do
					table.insert(items, entry)
				end
				pending = {}
				waiting = 0
				post("/v1/errors", { jobId = game.JobId, placeVersion = game.PlaceVersion, items = items })
			end
		end
	end)
end
