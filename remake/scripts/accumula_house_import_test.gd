extends Node3D

const HOUSE_SCENE: PackedScene = preload("res://remake/assets/import_tests/accumula_house_1/t2_house01.dae")
const HOUSE_SCALE := 0.05

func _ready() -> void:
	_build_test_stage()
	_add_house()
	_add_camera()
	_add_lighting()
	_add_overlay()

func _build_test_stage() -> void:
	var floor := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(16.0, 16.0)
	floor.mesh = plane
	var floor_material := StandardMaterial3D.new()
	floor_material.albedo_color = Color("#68766b")
	floor_material.roughness = 1.0
	floor.material_override = floor_material
	add_child(floor)

	var grid := MeshInstance3D.new()
	var grid_mesh := ImmediateMesh.new()
	grid_mesh.surface_begin(Mesh.PRIMITIVE_LINES)
	for i in range(-8, 9):
		var p := float(i)
		grid_mesh.surface_add_vertex(Vector3(p, 0.012, -8.0))
		grid_mesh.surface_add_vertex(Vector3(p, 0.012, 8.0))
		grid_mesh.surface_add_vertex(Vector3(-8.0, 0.012, p))
		grid_mesh.surface_add_vertex(Vector3(8.0, 0.012, p))
	grid_mesh.surface_end()
	grid.mesh = grid_mesh
	var grid_material := StandardMaterial3D.new()
	grid_material.albedo_color = Color("#9ba69a")
	grid_material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	grid.material_override = grid_material
	add_child(grid)

func _add_house() -> void:
	var house := HOUSE_SCENE.instantiate() as Node3D
	house.name = "AccumulaHouse1"
	house.scale = Vector3.ONE * HOUSE_SCALE
	add_child(house)

func _add_camera() -> void:
	var camera := Camera3D.new()
	camera.name = "TestCamera"
	camera.position = Vector3(8.0, 6.0, 10.0)
	camera.look_at(Vector3.ZERO, Vector3.UP)
	camera.current = true
	camera.fov = 50.0
	add_child(camera)

func _add_lighting() -> void:
	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-48.0, -32.0, 0.0)
	light.light_energy = 1.4
	add_child(light)

	var world := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#dce5ed")
	environment.ambient_light_energy = 0.7
	world.environment = environment
	add_child(world)

func _add_overlay() -> void:
	var canvas := CanvasLayer.new()
	add_child(canvas)
	var label := Label.new()
	label.text = "ACCUMULA HOUSE 1  |  IMPORT TEST\nScale: 0.05  |  Inspect materials, orientation and proportions"
	label.position = Vector2(16.0, 16.0)
	label.add_theme_color_override("font_color", Color("#ffffff"))
	label.add_theme_color_override("font_shadow_color", Color("#17232b"))
	label.add_theme_constant_override("shadow_offset_x", 1)
	label.add_theme_constant_override("shadow_offset_y", 1)
	canvas.add_child(label)
