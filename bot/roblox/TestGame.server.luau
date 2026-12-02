--[[
	Brickops · jeu de test
	À mettre dans ServerScriptService, à côté du module LiveOps, dans un jeu de test seulement (pas dans un vrai jeu).

	  - leaderstats Gems et Coins : les codes « 500 gems » ou « 100 coins » s'y ajoutent ;
	  - événements, récompenses et config en direct s'affichent dans la console du serveur (F9 › Server) ;
	  - la brique rouge « Error brick » déclenche une erreur de script : elle doit arriver dans /errors.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")

Players.PlayerAdded:Connect(function(player)
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	for _, name in { "Gems", "Coins" } do
		local value = Instance.new("IntValue")
		value.Name = name
		value.Parent = stats
	end
	stats.Parent = player
end)

-- Le module crée ses dossiers au démarrage : on les attend.
local server = ServerStorage:WaitForChild("LiveOps", 30)
if server then
	server:WaitForChild("EventStarted").Event:Connect(function(event)
		print("[Test] Event started:", event.name, "until", event.endsAt)
	end)
	server:WaitForChild("EventEnded").Event:Connect(function(event)
		print("[Test] Event ended:", event.name)
	end)
	server:WaitForChild("GrantReward").Event:Connect(function(player, reward)
		print("[Test] Reward for", player.Name, ":", reward.text, "from code", reward.code)
	end)
else
	warn("[Test] LiveOps module not found: add it to ServerScriptService (Discord › /setup › Get module).")
end

local shared = ReplicatedStorage:WaitForChild("LiveOps", 30)
local config = shared and shared:WaitForChild("Config", 30)
if config then
	config.AttributeChanged:Connect(function(key)
		print("[Test] Config", key, "=", config:GetAttribute(key))
	end)
end

-- Brique rouge : la toucher provoque une erreur de script (une fois toutes les 5 secondes au plus).
local brick = Instance.new("Part")
brick.Name = "Error brick"
brick.Size = Vector3.new(6, 1, 6)
brick.Position = Vector3.new(0, 0.5, -20)
brick.Anchored = true
brick.BrickColor = BrickColor.new("Really red")
brick.Parent = workspace

local last = 0
brick.Touched:Connect(function(hit)
	if not Players:GetPlayerFromCharacter(hit.Parent) or os.clock() - last < 5 then
		return
	end
	last = os.clock()
	error("Brickops test error: the error brick was touched")
end)
