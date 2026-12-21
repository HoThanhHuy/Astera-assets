extends Node3D

# Use the original asset folder already present in the user's project.
const HOUSE_SCENE: PackedScene = preload("res://Buildings - Accumula House 1/t2_house01.dae")
const HOUSE_SCALE := 0.05

func _ready() -> void:
	var house := _add_house()
	var house_bounds := _get_house_bounds(house)
	_build_test_stage(house_bounds)
	_add_camera(house_bounds)
	_add_lighting()
	_add_overlay()

func _add_house() -> Node3D:
	var house := HOUSE_SCENE.instantiate() as Node3D
	house.name = "AccumulaHouse1"
	house.scale = Vector3.ONE * HOUSE_SCALE
	add_child(house)
	return house

func _get_house_bounds(house: Node3D) -> AABB:
	var mesh_nodes := house.find_children("*", "MeshInstance3D", true, false)
	var has_bounds := false
	var combined := AABB()

	for node in mesh_nodes:
		var mesh_instance := node as MeshInstance3D
		if mesh_instance.mesh == null:
			continue
		var local_bounds := mesh_instance.get_aabb()
		for x in [local_bounds.position.x, local_bounds.end.x]:
			for y in [local_bounds.position.y, local_bounds.end.y]:
				for z in [local_bounds.position.z, local_bounds.end.z]:
					var local_corner := Vector3(x, y, z)
					var point := to_local(mesh_instance.to_global(local_corner))
					if not has_bounds:
						combined = AABB(point, Vector3.ZERO)
						has_bounds = true
					else:
						combined = combined.expand(point)

	if not has_bounds:
		push_warning("No MeshInstance3D bounds found in Accumula House 1; using fallback bounds.")
		return AABB(Vector3(-2.0, 0.0, -2.0), Vector3(4.0, 4.0, 4.0))
	return combined

func _build_test_stage(house_bounds: AABB) -> void:
	var floor_size := maxf(12.0, maxf(house_bounds.size.x, house_bounds.size.z) * 2.5)
	var floor_center := Vector3(house_bounds.get_center().x, house_bounds.position.y - 0.03, house_bounds.get_center().z)

	var floor := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(floor_size, floor_size)
	floor.mesh = plane
	floor.position = floor_center
	var floor_material := StandardMaterial3D.new()
	floor_material.albedo_color = Color("#68766b")
	floor_material.roughness = 1.0
	floor.material_override = floor_material
	add_child(floor)

	var grid := MeshInstance3D.new()
	var grid_mesh := ImmediateMesh.new()
	grid_mesh.surface_begin(Mesh.PRIMITIVE_LINES)
	var half_size := floor_size * 0.5
	var grid_step := maxf(1.0, floor_size / 16.0)
	var steps := int(ceil(half_size / grid_step))
	for i in range(-steps, steps + 1):
		var offset := float(i) * grid_step
		grid_mesh.surface_add_vertex(Vector3(floor_center.x + offset, floor_center.y + 0.012, floor_center.z - half_size))
		grid_mesh.surface_add_vertex(Vector3(floor_center.x + offset, floor_center.y + 0.012, floor_center.z + half_size))
		grid_mesh.surface_add_vertex(Vector3(floor_center.x - half_size, floor_center.y + 0.012, floor_center.z + offset))
		grid_mesh.surface_add_vertex(Vector3(floor_center.x + half_size, floor_center.y + 0.012, floor_center.z + offset))
	grid_mesh.surface_end()
	grid.mesh = grid_mesh
	var grid_material := StandardMaterial3D.new()
	grid_material.albedo_color = Color("#9ba69a")
	grid_material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	grid.material_override = grid_material
	add_child(grid)

func _add_camera(house_bounds: AABB) -> void:
	var camera := Camera3D.new()
	camera.name = "TestCamera"
	camera.fov = 50.0
	var target := house_bounds.get_center()
	var largest_dimension := maxf(house_bounds.size.x, maxf(house_bounds.size.y, house_bounds.size.z))
	var distance := maxf(8.0, largest_dimension * 1.9)
	var view_direction := Vector3(1.0, 0.72, 1.0).normalized()
	camera.position = target + view_direction * distance
	camera.look_at(target, Vector3.UP)
	camera.current = true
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
	label.text = "ACCUMULA HOUSE 1  |  IMPORT TEST\nAuto-framed from imported mesh bounds  |  Scale: 0.05"
	label.position = Vector2(16.0, 16.0)
	label.add_theme_color_override("font_color", Color("#ffffff"))
	label.add_theme_color_override("font_shadow_color", Color("#17232b"))
	label.add_theme_constant_override("shadow_offset_x", 1)
	label.add_theme_constant_override("shadow_offset_y", 1)
	canvas.add_child(label)
