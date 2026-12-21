extends Node2D

# First playable-map layout study. Coordinates use a 512x384 DS-style viewport.
const W := 512
const H := 384

var sea_tex: Texture2D
var grass_tex: Texture2D
var sand_tex: Texture2D
var shore_tex: Texture2D
var sea_grass_tex: Texture2D
var path_a_tex: Texture2D
var path_b_tex: Texture2D

func _ready() -> void:
	sea_tex = load("res://../sea_mizu1.png")
	grass_tex = load("res://../summer/grass01ax.png")
	sand_tex = load("res://../sand_tex004.png")
	shore_tex = load("res://../shore01.png")
	sea_grass_tex = load("res://sea_grass.png")
	path_a_tex = load("res://../michi01a.png")
	path_b_tex = load("res://../michi01b.png")
	queue_redraw()

func _draw() -> void:
	# Open water.
	if sea_tex:
		draw_texture_rect(sea_tex, Rect2(0, 0, W, H), true)
	else:
		draw_rect(Rect2(0, 0, W, H), Color("#174c68"))

	# Newark is built on a broad, gently curving coastal headland.
	var land := PackedVector2Array([
		Vector2(0, 0), Vector2(390, 0), Vector2(420, 25), Vector2(452, 55),
		Vector2(512, 76), Vector2(512, 384), Vector2(350, 384),
		Vector2(332, 358), Vector2(300, 350), Vector2(276, 363),
		Vector2(245, 355), Vector2(218, 369), Vector2(180, 355),
		Vector2(158, 334), Vector2(126, 325), Vector2(102, 300),
		Vector2(72, 288), Vector2(58, 260), Vector2(24, 242),
		Vector2(0, 215)
	])
	draw_colored_polygon(land, Color("#6d9c55"))
	draw_polyline(land + PackedVector2Array([land[0]]), Color("#d9c18b"), 5.0, true)

	# Tiled grass texture, kept inside the main inland plateau.
	if grass_tex:
		draw_texture_rect(grass_tex, Rect2(24, 24, 430, 260), true, Color(1, 1, 1, 0.32))

	# Sandy coves and a narrow beach along the southern/eastern shoreline.
	draw_colored_polygon(PackedVector2Array([
		Vector2(180, 334), Vector2(218, 344), Vector2(246, 344),
		Vector2(275, 352), Vector2(304, 340), Vector2(334, 350),
		Vector2(360, 365), Vector2(320, 374), Vector2(260, 365),
		Vector2(220, 370), Vector2(190, 357)
	]), Color("#d9c18b"))
	if sand_tex:
		draw_texture_rect(sand_tex, Rect2(210, 345, 125, 24), true, Color(1, 1, 1, 0.8))
	if shore_tex:
		draw_texture_rect(shore_tex, Rect2(325, 330, 16, 16), false)

	# Small green headland / grassy verge near the water.
	if sea_grass_tex:
		for p in [Vector2(30, 240), Vector2(58, 270), Vector2(375, 340), Vector2(410, 300)]:
			draw_texture(sea_grass_tex, p)

	# Main lane, then a spur toward the harbour.
	var road := PackedVector2Array([
		Vector2(72, 24), Vector2(72, 85), Vector2(110, 125),
		Vector2(175, 155), Vector2(235, 198), Vector2(286, 250),
		Vector2(315, 310)
	])
	draw_polyline(road, Color("#e4d4ad"), 12.0, true)
	draw_polyline(road, Color("#bca77d"), 1.5, true)
	draw_line(Vector2(235, 198), Vector2(365, 205), Color("#e4d4ad"), 9.0)
	if path_a_tex:
		draw_texture_rect(path_a_tex, Rect2(86, 91, 32, 16), false, Color(1, 1, 1, 0.55))
	if path_b_tex:
		draw_texture_rect(path_b_tex, Rect2(226, 190, 16, 16), false, Color(1, 1, 1, 0.55))

	# Fifteen small homes arranged in two loose neighbourhood clusters.
	var homes := [
		Vector2(38, 48), Vector2(105, 48), Vector2(155, 80), Vector2(215, 95),
		Vector2(290, 55), Vector2(355, 90), Vector2(42, 145), Vector2(100, 170),
		Vector2(160, 205), Vector2(205, 250), Vector2(265, 285), Vector2(365, 150),
		Vector2(405, 205), Vector2(390, 265), Vector2(330, 285)
	]
	for i in range(homes.size()):
		_draw_house(homes[i], i)

	# Pokémon Research Centre is the largest building, near the town square.
	_draw_building(Vector2(250, 135), Vector2(54, 38), Color("#e9e5d7"), Color("#b74b48"))
	_draw_label("POKÉMON RESEARCH", Vector2(220, 126), 8, Color("#263b45"))

	# Harbour, piers and a tiny fishing boat.
	draw_rect(Rect2(300, 330, 92, 7), Color("#805a3b"))
	draw_rect(Rect2(322, 337, 7, 34), Color("#805a3b"))
	draw_rect(Rect2(360, 337, 7, 28), Color("#805a3b"))
	draw_colored_polygon(PackedVector2Array([
		Vector2(382, 315), Vector2(414, 315), Vector2(407, 326), Vector2(389, 326)
	]), Color("#f1eee1"))
	draw_line(Vector2(398, 315), Vector2(398, 299), Color("#6b4d36"), 2.0)
	draw_colored_polygon(PackedVector2Array([
		Vector2(399, 300), Vector2(410, 312), Vector2(399, 312)
	]), Color("#e8e0c7"))

	# Coastal lookout / lighthouse.
	draw_colored_polygon(PackedVector2Array([
		Vector2(452, 270), Vector2(464, 270), Vector2(461, 300), Vector2(455, 300)
	]), Color("#eee6d1"))
	draw_rect(Rect2(452, 265, 12, 7), Color("#b84c48"))
	draw_circle(Vector2(458, 264), 4, Color("#f6dc8a"))

	# Tree clusters and the town square.
	for p in [Vector2(25, 100), Vector2(135, 30), Vector2(185, 48), Vector2(315, 105),
		Vector2(430, 120), Vector2(450, 180), Vector2(120, 250), Vector2(180, 295),
		Vector2(290, 235), Vector2(420, 285)]:
		_draw_tree(p)
	draw_rect(Rect2(218, 174, 34, 22), Color("#c9b58b"))
	draw_rect(Rect2(222, 178, 26, 14), Color("#e8d9b8"))
	_draw_label("NEWARK", Vector2(12, 18), 12, Color("#fff3d4"))
	_draw_label("BEACH", Vector2(258, 365), 8, Color("#4b5960"))
	_draw_label("HARBOUR", Vector2(333, 326), 8, Color("#fff3d4"))

func _draw_house(pos: Vector2, variant: int) -> void:
	var body := Color("#e8dfc9") if variant % 2 == 0 else Color("#d8d0bd")
	var roof := Color("#a94d43") if variant % 3 != 0 else Color("#536c78")
	_draw_building(pos, Vector2(27, 21), body, roof)

func _draw_building(pos: Vector2, size: Vector2, body: Color, roof: Color) -> void:
	var r := Rect2(pos, size)
	draw_rect(Rect2(pos + Vector2(2, 4), size), Color(0, 0, 0, 0.22))
	draw_rect(r, body)
	draw_colored_polygon(PackedVector2Array([
		pos + Vector2(-3, 5), pos + Vector2(size.x * 0.5, -5),
		pos + Vector2(size.x + 3, 5), pos + Vector2(size.x + 3, 10),
		pos + Vector2(-3, 10)
	]), roof)
	draw_rect(Rect2(pos + Vector2(size.x * 0.43, size.y - 9), Vector2(5, 9)), Color("#76513d"))
	draw_rect(Rect2(pos + Vector2(4, 10), Vector2(5, 5)), Color("#82b9c8"))

func _draw_tree(pos: Vector2) -> void:
	draw_rect(Rect2(pos + Vector2(5, 9), Vector2(4, 9)), Color("#72533b"))
	draw_circle(pos + Vector2(7, 6), 10, Color("#39734a"))
	draw_circle(pos + Vector2(1, 9), 6, Color("#4e8a51"))
	draw_circle(pos + Vector2(13, 10), 6, Color("#5b9656"))

func _draw_label(value: String, pos: Vector2, size: int, color: Color) -> void:
	var font := ThemeDB.fallback_font
	draw_string(font, pos, value, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)
