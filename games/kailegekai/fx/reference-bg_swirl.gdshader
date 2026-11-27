shader_type canvas_item;
// 背景：缓慢流动的颜料漩涡（自己写的，学 Balatro 的感觉；压暗、低饱和，只做氛围）。
// 按 pixel 大小取整成像素块；三色按「颜料厚度」混。Compatibility 渲染器可跑。
uniform vec4 col_a : source_color = vec4(0.13, 0.17, 0.18, 1.0);
uniform vec4 col_b : source_color = vec4(0.18, 0.22, 0.22, 1.0);
uniform vec4 col_c : source_color = vec4(0.22, 0.17, 0.17, 1.0);
uniform float pixel = 6.0;
uniform float speed = 0.06;
uniform float swirl = 1.6;
uniform vec2 size = vec2(1920.0, 1080.0);

void fragment() {
	vec2 sp = floor(UV * size / pixel) * pixel;
	vec2 uv = (sp - 0.5 * size) / length(size);
	float r = length(uv);
	float t = TIME * speed;
	float a = atan(uv.y, uv.x) + t * 0.7 - swirl * r;
	uv = vec2(cos(a), sin(a)) * r * 9.0;
	vec2 q = uv;
	for (int i = 0; i < 4; i++) {
		q += 0.55 * vec2(sin(q.y * 1.1 + t * 3.0 + float(i)), cos(q.x * 0.9 - t * 2.3 + float(i) * 1.7));
	}
	float paint = 0.5 + 0.5 * sin(length(q) * 0.9 + q.x * 0.35);
	float band = smoothstep(0.32, 0.36, paint) - smoothstep(0.62, 0.66, paint);
	vec3 c = mix(col_a.rgb, col_b.rgb, smoothstep(0.2, 0.8, paint));
	c = mix(c, col_c.rgb, band * 0.6);
	// 中间略亮、四角更暗
	c *= 1.08 - r * 0.55;
	COLOR = vec4(c, 1.0);
}
