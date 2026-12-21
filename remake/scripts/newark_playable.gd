extends Node3D

# Newark playable blockout. All geometry is temporary and replaceable.
const WALK_SPEED := 6.0
const MAP_HALF_WIDTH := 23.0
const MAP_NORTH := -20.0
const MAP_SOUTH := 20.0

var player: CharacterBody3D
var step_count := 0
var hud: Label
var move_cooldown := 0.0

var mats := {}

func _ready() -> void:
	_build_materials()
	_build_ground_and_coast()
	_build_roads_and_paths()
	_build_town()
	_build_research_center()
	_build_dock_and_waterfront()
	_build_trees_and_gardens()
	_build_boundaries()
	_build_player()
	_build_camera_and_lighting()
	_build_hud()

func _physics_process(delta: float) -> void:
	if player == null:
		return
	var input_dir := Vector2(
		float(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT)),
		float(Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP))
	)
	if input_dir.length() > 1.0:
		input_dir = input_dir.normalized()
	player.velocity.x = input_dir.x * WALK_SPEED
	player.velocity.z = input_dir.y * WALK_SPEED
	player.velocity.y = 0.0
	player.move_and_slide()
	if input_dir.length() > 0.1:
		move_cooldown -= delta
		if move_cooldown <= 0.0:
			step_count += 1
			move_cooldown = 0.22
			hud.text = "NEWARK  |  STEPS %03d\nWASD / ARROW KEYS  •  EXPLORE THE COAST" % step_count

func _build_materials() -> void:
	mats = {
		"grass": _mat("#78bd58"), "grass_light": _mat("#9bd66c"),
		"grass_dark": _mat("#4d984c"), "path": _mat("#e8c982"),
		"sand": _mat("#f0d99a"), "water": _mat("#43b9d6"),
		"water_light": _mat("#7ce0e5"), "wood": _mat("#98613d"),
		"wood_light": _mat("#c48a55"), "wall": _mat("#f0dfbd"),
		"wall_white": _mat("#f7f0dd"), "roof_blue": _mat("#1879d0"),
		"roof_dark": _mat("#125aa9"), "roof_red": _mat("#b95645"),
		"roof_green": _mat("#498b65"), "glass": _mat("#8ed7e5"),
		"stone": _mat("#9caa9a"), "leaf": _mat("#23834e"),
		"leaf_light": _mat("#43a95b"), "trunk": _mat("#795039"),
		"flower": _mat("#fff0a6"), "white": _mat("#fffaf0"),
		"red": _mat("#d94f43"), "dark": _mat("#26384a"),
		"metal": _mat("#849da4"), "sign": _mat("#d9e5d4")
	}

func _mat(hex: String) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = Color(hex)
	material.roughness = 1.0
	return material

func _box(parent: Node3D, size: Vector3, pos: Vector3, material: Material, collision := false, rot := Vector3.ZERO) -> MeshInstance3D:
	var mesh_instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mesh_instance.mesh = mesh
	mesh_instance.position = pos
	mesh_instance.rotation_degrees = rot
	mesh_instance.material_override = material
	parent.add_child(mesh_instance)
	if collision:
		var body := StaticBody3D.new()
		body.position = pos
		parent.add_child(body)
		var shape_node := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = size
		shape_node.shape = shape
		body.add_child(shape_node)
	return mesh_instance

func _cylinder(parent: Node3D, radius: float, height: float, pos: Vector3, material: Material) -> void:
	var item := MeshInstance3D.new()
	var mesh := CylinderMesh.new()
	mesh.top_radius = radius
	mesh.bottom_radius = radius
	mesh.height = height
	item.mesh = mesh
	item.position = pos
	item.material_override = material
	parent.add_child(item)

func _build_ground_and_coast() -> void:
	_box(self, Vector3(48.0, 0.35, 42.0), Vector3(0.0, -0.25, 0.0), mats.grass)
	_box(self, Vector3(48.0, 0.18, 8.0), Vector3(0.0, -0.02, 16.0), mats.sand)
	_box(self, Vector3(48.0, 0.25, 18.0), Vector3(0.0, -0.18, 28.0), mats.water)
	# Bright shallow-water edge and small wave bands.
	_box(self, Vector3(48.0, 0.08, 1.0), Vector3(0.0, 0.0, 20.2), mats.water_light)
	for i in range(7):
		var x := -20.0 + float(i) * 6.5
		_box(self, Vector3(3.2, 0.035, 0.16), Vector3(x, 0.04, 22.0 + float(i % 2) * 1.5), mats.water_light)

func _build_roads_and_paths() -> void:
	# Main north gate road and village cross street.
	_box(self, Vector3(5.0, 0.10, 34.0), Vector3(0.0, 0.02, -3.0), mats.path)
	_box(self, Vector3(35.0, 0.10, 4.5), Vector3(0.0, 0.03, 1.0), mats.path)
	_box(self, Vector3(12.0, 0.10, 3.2), Vector3(0.0, 0.04, 10.0), mats.path)
	# Footpaths to the homes.
	for x in [-15.0, -8.0, 8.0, 15.0]:
		for z in [-10.0, -3.0, 5.0]:
			_box(self, Vector3(1.5, 0.08, 3.5), Vector3(x, 0.08, z + 2.0), mats.path)

func _build_town() -> void:
	var homes := [
		Vector3(-15.0, 0.0, -11.0), Vector3(-8.0, 0.0, -11.0),
		Vector3(8.0, 0.0, -11.0), Vector3(15.0, 0.0, -11.0),
		Vector3(-15.0, 0.0, -3.0), Vector3(-8.0, 0.0, -3.0),
		Vector3(8.0, 0.0, -3.0), Vector3(15.0, 0.0, -3.0),
		Vector3(-15.0, 0.0, 5.0), Vector3(-8.0, 0.0, 5.0),
		Vector3(8.0, 0.0, 5.0), Vector3(15.0, 0.0, 5.0),
		Vector3(-12.0, 0.0, 10.0), Vector3(12.0, 0.0, 10.0),
		Vector3(-19.0, 0.0, 1.0)
	]
	var roof_mats = [mats.roof_blue, mats.roof_red, mats.roof_green, mats.roof_blue]
	for i in range(homes.size()):
		_build_house("CoastalHome_%02d" % (i + 1), homes[i], roof_mats[i % roof_mats.size()], i % 3)

func _build_house(house_name: String, p: Vector3, roof_mat: Material, style: int) -> void:
	var house := StaticBody3D.new()
	house.name = house_name
	house.position = p
	add_child(house)
	_box(house, Vector3(4.2, 2.55, 3.5), Vector3(0.0, 1.35, 0.0), mats.wall, true)
	_box(house, Vector3(4.45, 0.18, 3.75), Vector3(0.0, 0.18, 0.0), mats.wood_light)
	# Two sloped roof wings form a simple bright gable roof.
	_box(house, Vector3(2.45, 0.32, 4.1), Vector3(-1.0, 2.95, 0.0), roof_mat, false, Vector3(0.0, 0.0, -27.0))
	_box(house, Vector3(2.45, 0.32, 4.1), Vector3(1.0, 2.95, 0.0), roof_mat, false, Vector3(0.0, 0.0, 27.0))
	_box(house, Vector3(0.9, 1.65, 0.12), Vector3(0.0, 1.05, 1.82), mats.wood)
	_box(house, Vector3(0.55, 0.9, 0.08), Vector3(0.0, 1.0, 1.9), mats.wood_light)
	for wx in [-1.35, 1.35]:
		_box(house, Vector3(0.72, 0.78, 0.12), Vector3(wx, 1.45, 1.82), mats.glass)
		_box(house, Vector3(0.9, 0.12, 0.18), Vector3(wx, 1.45, 1.9), mats.white)
		_box(house, Vector3(0.12, 0.9, 0.18), Vector3(wx, 1.45, 1.9), mats.white)
	if style == 1:
		_box(house, Vector3(1.0, 0.18, 0.35), Vector3(0.0, 2.1, 2.0), mats.roof_blue)
	else:
		_box(house, Vector3(1.2, 0.15, 0.25), Vector3(0.0, 2.2, 1.95), mats.wood_light)

func _build_research_center() -> void:
	var lab := StaticBody3D.new()
	lab.name = "Newark_Pokemon_Research_Centre"
	lab.position = Vector3(0.0, 0.0, -14.5)
	add_child(lab)
	_box(lab, Vector3(7.0, 3.2, 4.8), Vector3(0.0, 1.65, 0.0), mats.wall_white, true)
	_box(lab, Vector3(7.5, 0.25, 5.3), Vector3(0.0, 3.35, 0.0), mats.roof_blue)
	_box(lab, Vector3(7.2, 0.2, 5.0), Vector3(0.0, 3.52, 0.0), mats.roof_dark)
	_box(lab, Vector3(1.1, 1.9, 0.16), Vector3(0.0, 1.0, 2.48), mats.wood)
	for x in [-2.4, 2.4]:
		_box(lab, Vector3(1.15, 1.2, 0.14), Vector3(x, 1.8, 2.48), mats.glass)
	_box(lab, Vector3(2.2, 0.55, 0.16), Vector3(0.0, 2.7, 2.5), mats.sign)
	_box(lab, Vector3(0.22, 0.22, 0.2), Vector3(0.0, 2.72, 2.62), mats.red)
	_box(lab, Vector3(0.65, 0.12, 0.22), Vector3(0.0, 2.72, 2.64), mats.red)
	# A small forecourt makes the lab read as a landmark.
	_box(self, Vector3(9.0, 0.08, 3.0), Vector3(0.0, 0.08, -10.3), mats.path)

func _build_dock_and_waterfront() -> void:
	# Pier starts on the beach and reaches out over the water.
	_box(self, Vector3(3.4, 0.35, 12.0), Vector3(10.0, 0.15, 25.5), mats.wood)
	for z in [20.0, 23.0, 26.0, 29.0, 32.0]:
		for x in [8.6, 11.4]:
			_box(self, Vector3(0.3, 0.8, 0.3), Vector3(x, -0.15, z), mats.wood)
	for x in [8.35, 11.65]:
		_box(self, Vector3(0.18, 0.65, 12.0), Vector3(x, 0.48, 25.5), mats.wood_light)
	# Fishing hut and mooring bollards.
	_box(self, Vector3(2.6, 1.8, 2.2), Vector3(16.0, 0.9, 14.0), mats.wall)
	_box(self, Vector3(2.9, 0.25, 2.5), Vector3(16.0, 1.95, 14.0), mats.roof_red)
	for x in [7.5, 12.5]:
		_cylinder(self, 0.22, 0.65, Vector3(x, 0.32, 19.2), mats.metal)

func _build_trees_and_gardens() -> void:
	var tree_positions := [
		Vector3(-20.0, 0.0, -15.0), Vector3(-18.0, 0.0, -8.0), Vector3(-20.0, 0.0, 7.0),
		Vector3(20.0, 0.0, -15.0), Vector3(20.0, 0.0, -7.0), Vector3(20.0, 0.0, 4.0),
		Vector3(-19.0, 0.0, 14.0), Vector3(-14.0, 0.0, 13.0), Vector3(3.0, 0.0, 13.0),
		Vector3(18.0, 0.0, 10.0), Vector3(4.0, 0.0, -18.0), Vector3(-5.0, 0.0, -18.0)
	]
	for p in tree_positions:
		_build_tree(p)
	# Small garden beds, hedges and flowers around houses.
	for x in [-17.0, -10.0, 10.0, 17.0]:
		for z in [-8.0, 0.0, 7.0]:
			_box(self, Vector3(2.8, 0.12, 1.0), Vector3(x, 0.08, z), mats.grass_light)
			for j in range(3):
				_cylinder(self, 0.24, 0.38, Vector3(x - 0.75 + float(j) * 0.75, 0.32, z), mats.leaf)
			_box(self, Vector3(0.18, 0.18, 0.18), Vector3(x + 1.0, 0.28, z + 0.15), mats.flower)
	# A few shrubs along the northern edge frame the only road exit.
	for x in [-17.0, -13.0, 13.0, 17.0]:
		_build_tree(Vector3(x, 0.0, -19.0), 0.8)

func _build_tree(p: Vector3, scale_factor := 1.0) -> void:
	var tree := Node3D.new()
	tree.position = p
	tree.scale = Vector3.ONE * scale_factor
	add_child(tree)
	_cylinder(tree, 0.22, 1.5, Vector3(0.0, 0.75, 0.0), mats.trunk)
	_cylinder(tree, 1.0, 1.35, Vector3(0.0, 2.0, 0.0), mats.leaf)
	_cylinder(tree, 0.72, 1.0, Vector3(0.0, 2.75, 0.0), mats.leaf_light)

func _build_boundaries() -> void:
	# North opening is intentionally left clear as Newark's only road exit.
	_box(self, Vector3(21.0, 2.0, 0.5), Vector3(-13.5, 0.8, -21.0), mats.grass, true)
	_box(self, Vector3(21.0, 2.0, 0.5), Vector3(13.5, 0.8, -21.0), mats.grass, true)
	_box(self, Vector3(0.5, 2.0, 42.0), Vector3(-24.0, 0.8, 0.0), mats.grass, true)
	_box(self, Vector3(0.5, 2.0, 42.0), Vector3(24.0, 0.8, 0.0), mats.grass, true)
	# Shoreline blocks swimming, while a gap keeps the pier walkable.
	_box(self, Vector3(32.0, 2.0, 0.5), Vector3(-8.0, 0.8, 20.5), mats.grass, true)
	_box(self, Vector3(12.0, 2.0, 0.5), Vector3(18.0, 0.8, 20.5), mats.grass, true)
	_box(self, Vector3(48.0, 2.0, 0.5), Vector3(0.0, 0.8, 36.0), mats.grass, true)

func _build_player() -> void:
	player = CharacterBody3D.new()
	player.name = "PlayerPlaceholder"
	player.position = Vector3(0.0, 0.85, 6.0)
	add_child(player)
	var collision := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.42
	capsule.height = 1.55
	collision.shape = capsule
	player.add_child(collision)
	# Temporary colourful human-shaped marker; replace with a BW2 sprite later.
	_box(player, Vector3(0.72, 0.85, 0.42), Vector3(0.0, 0.0, 0.0), mats.red)
	var head := MeshInstance3D.new()
	var head_mesh := BoxMesh.new()
	head_mesh.size = Vector3(0.48, 0.38, 0.42)
	head.mesh = head_mesh
	head.position = Vector3(0.0, 0.6, 0.0)
	head.material_override = mats.wall_white
	player.add_child(head)
	_box(player, Vector3(0.52, 0.18, 0.44), Vector3(0.0, 0.52, 0.0), mats.dark)
	_box(player, Vector3(0.24, 0.32, 0.28), Vector3(-0.2, -0.52, 0.0), mats.dark)
	_box(player, Vector3(0.24, 0.32, 0.28), Vector3(0.2, -0.52, 0.0), mats.dark)

func _build_camera_and_lighting() -> void:
	var camera := Camera3D.new()
	camera.name = "NewarkCamera"
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = 43.0
	camera.position = Vector3(0.0, 48.0, 31.0)
	camera.look_at(Vector3(0.0, 0.0, 4.0), Vector3.UP)
	camera.current = true
	add_child(camera)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52.0, -25.0, 0.0)
	sun.light_energy = 1.15
	add_child(sun)
	var environment_node := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("#a9d9e8")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#d7edcf")
	environment.ambient_light_energy = 0.8
	environment_node.environment = environment
	add_child(environment_node)

func _build_hud() -> void:
	var canvas := CanvasLayer.new()
	add_child(canvas)
	var panel := PanelContainer.new()
	panel.position = Vector2(12.0, 12.0)
	panel.size = Vector2(360.0, 54.0)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.08, 0.16, 0.18, 0.82)
	style.corner_radius_top_left = 5
	style.corner_radius_top_right = 5
	style.corner_radius_bottom_left = 5
	style.corner_radius_bottom_right = 5
	panel.add_theme_stylebox_override("panel", style)
	canvas.add_child(panel)
	hud = Label.new()
	hud.text = "NEWARK  |  STEPS 000\nWASD / ARROW KEYS  •  EXPLORE THE COAST"
	hud.add_theme_color_override("font_color", Color("#ffffff"))
	hud.add_theme_font_size_override("font_size", 15)
	panel.add_child(hud)
