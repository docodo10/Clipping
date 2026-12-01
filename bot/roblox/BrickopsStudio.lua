--[[
	Brickops · Roblox Studio plugin
	Pairs Studio with your Discord server, installs the game module in one click, shows your live codes,
	events, config and servers while you build, and posts update notes to Discord.

	Install: put this file in your Plugins folder (Plugins tab › Plugins Folder), then restart Studio.
	Pair: run /studio in Discord, press "Pair Studio", and type the code here. The code works once.

	This file holds no secret. The token you get by pairing is saved in this plugin's settings on your computer
	and can be revoked from Discord with "Unpair".
]]

local ENDPOINT = "{{ENDPOINT}}"
local SETTING = "BrickopsToken"

local ChangeHistoryService = game:GetService("ChangeHistoryService")
local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")
local ScriptEditorService = game:GetService("ScriptEditorService")
local ServerScriptService = game:GetService("ServerScriptService")
local StudioService = game:GetService("StudioService")

local toolbar = plugin:CreateToolbar("Brickops")
local button = toolbar:CreateButton("Brickops", "Codes, events, config and servers from your Discord server", "")
button.ClickableWhenViewportHidden = true

local widget = plugin:CreateDockWidgetPluginGui("Brickops", DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right, false, false, 340, 520, 280, 360))
widget.Title = "Brickops"
widget.Name = "Brickops"

-- Interface ----------------------------------------------------------------------------------
local theme = settings().Studio.Theme
local function color(guide: Enum.StudioStyleGuideColor): Color3
	return theme:GetColor(guide)
end
local ACCENT = Color3.fromRGB(61, 108, 255)

local root = Instance.new("ScrollingFrame")
root.Size = UDim2.fromScale(1, 1)
root.BackgroundColor3 = color(Enum.StudioStyleGuideColor.MainBackground)
root.BorderSizePixel = 0
root.ScrollBarThickness = 6
root.AutomaticCanvasSize = Enum.AutomaticSize.Y
root.CanvasSize = UDim2.new()
root.Parent = widget

local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 8)
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Parent = root

local padding = Instance.new("UIPadding")
padding.PaddingTop = UDim.new(0, 12)
padding.PaddingBottom = UDim.new(0, 12)
padding.PaddingLeft = UDim.new(0, 12)
padding.PaddingRight = UDim.new(0, 12)
padding.Parent = root

local order = 0
local function nextOrder(): number
	order += 1
	return order
end

local function label(text: string, size: number?, bold: boolean?, dim: boolean?): TextLabel
	local item = Instance.new("TextLabel")
	item.BackgroundTransparency = 1
	item.Size = UDim2.new(1, 0, 0, 0)
	item.AutomaticSize = Enum.AutomaticSize.Y
	item.Font = if bold then Enum.Font.GothamMedium else Enum.Font.Gotham
	item.TextSize = size or 14
	item.TextWrapped = true
	item.RichText = false
	item.TextXAlignment = Enum.TextXAlignment.Left
	item.TextYAlignment = Enum.TextYAlignment.Top
	item.TextColor3 = color(if dim then Enum.StudioStyleGuideColor.DimmedText else Enum.StudioStyleGuideColor.MainText)
	item.Text = text
	item.LayoutOrder = nextOrder()
	item.Parent = root
	return item
end

local function box(placeholder: string, height: number, multiline: boolean?): TextBox
	local item = Instance.new("TextBox")
	item.Size = UDim2.new(1, 0, 0, height)
	item.BackgroundColor3 = color(Enum.StudioStyleGuideColor.InputFieldBackground)
	item.BorderColor3 = color(Enum.StudioStyleGuideColor.InputFieldBorder)
	item.TextColor3 = color(Enum.StudioStyleGuideColor.MainText)
	item.PlaceholderColor3 = color(Enum.StudioStyleGuideColor.DimmedText)
	item.PlaceholderText = placeholder
	item.Font = Enum.Font.Gotham
	item.TextSize = 14
	item.Text = ""
	item.ClearTextOnFocus = false
	item.MultiLine = multiline == true
	item.TextWrapped = multiline == true
	item.TextXAlignment = Enum.TextXAlignment.Left
	item.TextYAlignment = if multiline then Enum.TextYAlignment.Top else Enum.TextYAlignment.Center
	item.LayoutOrder = nextOrder()
	local inset = Instance.new("UIPadding")
	inset.PaddingLeft = UDim.new(0, 8)
	inset.PaddingRight = UDim.new(0, 8)
	inset.PaddingTop = UDim.new(0, 6)
	inset.PaddingBottom = UDim.new(0, 6)
	inset.Parent = item
	item.Parent = root
	return item
end

local function action(text: string, primary: boolean?): TextButton
	local item = Instance.new("TextButton")
	item.Size = UDim2.new(1, 0, 0, 32)
	item.AutoButtonColor = true
	item.BackgroundColor3 = if primary then ACCENT else color(Enum.StudioStyleGuideColor.Button)
	item.BorderSizePixel = 0
	item.TextColor3 = if primary then Color3.new(1, 1, 1) else color(Enum.StudioStyleGuideColor.ButtonText)
	item.Font = Enum.Font.GothamMedium
	item.TextSize = 14
	item.Text = text
	item.LayoutOrder = nextOrder()
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 6)
	corner.Parent = item
	item.Parent = root
	return item
end

local title = label("Brickops", 18, true)
local status = label("Not paired", 13, false, true)

-- Pairing
local pairHelp = label("In Discord, run /studio and press “Pair Studio”. Type the code here.", 13, false, true)
local codeBox = box("Pairing code", 32)
local pairButton = action("Pair", true)

-- Paired
local installButton = action("Install or update the game module", true)
local refreshButton = action("Refresh")
local summary = label("", 13)
local notesTitle = label("Update notes", 14, true)
local notesBox = box("What changed in this update? Posted to your Discord dev log.", 96, true)
local postButton = action("Post to Discord")
local unpairButton = action("Forget this Studio")
local message = label("", 13, false, true)

-- Requests -----------------------------------------------------------------------------------
local function token(): string?
	local value = plugin:GetSetting(SETTING)
	return if type(value) == "string" and value ~= "" then value else nil
end

local function request(path: string, body: { [string]: any }, withToken: boolean): (boolean, any)
	local headers = { ["Content-Type"] = "application/json" }
	if withToken then
		local saved = token()
		if not saved then
			return false, "not paired"
		end
		headers.Authorization = "Bearer " .. saved
	end
	local ok, response = pcall(HttpService.RequestAsync, HttpService, {
		Url = ENDPOINT .. path,
		Method = "POST",
		Headers = headers,
		Body = HttpService:JSONEncode(body),
	})
	if not ok then
		return false, "Can't reach the bot. Allow this plugin to make requests when Studio asks."
	end
	local decoded
	pcall(function()
		decoded = HttpService:JSONDecode(response.Body)
	end)
	if not response.Success then
		return false, if type(decoded) == "table" and decoded.error then decoded.error else response.StatusCode
	end
	return true, decoded
end

local function say(text: string)
	message.Text = text
end

local function studioUser(): string?
	local ok, name = pcall(function()
		return Players:GetNameFromUserIdAsync(StudioService:GetUserId())
	end)
	return if ok then name else nil
end

-- Screens ------------------------------------------------------------------------------------
local function show(paired: boolean)
	for _, item in { pairHelp, codeBox, pairButton } do
		item.Visible = not paired
	end
	for _, item in { installButton, refreshButton, summary, notesTitle, notesBox, postButton, unpairButton } do
		item.Visible = paired
	end
	if not paired then
		status.Text = "Not paired"
	end
end

local function list(lines: { string }, heading: string, items: { any }, each: (any) -> string)
	table.insert(lines, heading .. " (" .. #items .. ")")
	for index, item in items do
		if index > 6 then
			table.insert(lines, "  …")
			break
		end
		table.insert(lines, "  " .. each(item))
	end
end

local function refresh()
	local ok, state = request("/v1/studio/state", {}, true)
	if not ok then
		if state == "unauthorized" then
			plugin:SetSetting(SETTING, "")
			show(false)
			say("This Studio was unpaired from Discord. Pair it again.")
		else
			say(tostring(state))
		end
		return
	end
	status.Text = "Paired with " .. tostring(state.game or "your Discord server")
	local lines = {}
	local servers = state.servers or {}
	table.insert(lines, string.format("Servers: %d online, %d players", servers.count or 0, servers.players or 0))
	if (servers.outdated or 0) > 0 then
		table.insert(lines, string.format("  %d still on an older version: run /restart in Discord", servers.outdated))
	end
	table.insert(lines, if state.module and state.module.seenAt then "Game module: installed" else "Game module: not seen yet")
	list(lines, "Codes", state.codes or {}, function(item)
		return string.format("%s · %s · %d uses", item.code, item.reward, item.uses or 0)
	end)
	list(lines, "Events", state.events or {}, function(item)
		return string.format("%s · %s", item.name, item.status)
	end)
	local config = {}
	for key, value in state.config or {} do
		table.insert(config, key .. " = " .. tostring(value))
	end
	table.sort(config)
	list(lines, "Live config", config, function(item)
		return item
	end)
	if (state.errors or 0) > 0 then
		table.insert(lines, string.format("Game errors: %d groups, see /errors in Discord", state.errors))
	end
	summary.Text = table.concat(lines, "\n")
	say("")
end

-- Actions ------------------------------------------------------------------------------------
pairButton.MouseButton1Click:Connect(function()
	say("Pairing…")
	local ok, result = request("/v1/studio/pair", { code = codeBox.Text, user = studioUser(), place = game.Name }, false)
	if not ok or type(result) ~= "table" or type(result.token) ~= "string" then
		say(if result == "bad_code" then "That code is wrong or expired. Get a new one in Discord." else tostring(result))
		return
	end
	plugin:SetSetting(SETTING, result.token)
	codeBox.Text = ""
	show(true)
	refresh()
end)

installButton.MouseButton1Click:Connect(function()
	say("Downloading the module…")
	local ok, result = request("/v1/studio/module", {}, true)
	if not ok or type(result) ~= "table" or type(result.source) ~= "string" then
		say(if result == "no_public_url" then "The bot has no public address yet." else tostring(result))
		return
	end
	local module = ServerScriptService:FindFirstChild("LiveOps")
	if module and not module:IsA("Script") then
		say("ServerScriptService.LiveOps exists and is not a Script. Rename it first.")
		return
	end
	if not module then
		module = Instance.new("Script")
		module.Name = "LiveOps"
		module.Parent = ServerScriptService
	end
	local written = pcall(function()
		ScriptEditorService:UpdateSourceAsync(module, function()
			return result.source
		end)
	end)
	if not written then
		written = pcall(function()
			(module :: any).Source = result.source
		end)
	end
	if not written then
		say("Studio refused to write the script. Allow script injection for this plugin in Manage Plugins.")
		return
	end
	local httpOn = pcall(function()
		HttpService.HttpEnabled = true
	end)
	ChangeHistoryService:SetWaypoint("Brickops: install game module")
	say(
		if httpOn and HttpService.HttpEnabled
			then "Module installed in ServerScriptService.LiveOps. Publish the game to put it live."
			else "Module installed. Turn on Game Settings › Security › Allow HTTP Requests, then publish."
	)
end)

refreshButton.MouseButton1Click:Connect(refresh)

postButton.MouseButton1Click:Connect(function()
	if #notesBox.Text < 2 then
		say("Write a line or two first.")
		return
	end
	local ok, result = request("/v1/studio/update", { version = game.PlaceVersion, notes = notesBox.Text }, true)
	if ok then
		notesBox.Text = ""
		say("Posted to Discord.")
	elseif result == "no_channel" then
		say("Pick a dev log channel with /studio in Discord first.")
	elseif result == "slow_down" then
		say("Wait a minute before posting again.")
	else
		say(tostring(result))
	end
end)

unpairButton.MouseButton1Click:Connect(function()
	plugin:SetSetting(SETTING, "")
	show(false)
	say("Token removed from this computer. To revoke it for good, press Unpair in /studio.")
end)

button.Click:Connect(function()
	widget.Enabled = not widget.Enabled
end)

widget:GetPropertyChangedSignal("Enabled"):Connect(function()
	button:SetActive(widget.Enabled)
	if widget.Enabled and token() then
		task.spawn(refresh)
	end
end)

title.Text = "Brickops"
show(token() ~= nil)
if widget.Enabled and token() then
	task.spawn(refresh)
end
