shader_type canvas_item;
// 主菜单背景（自己写的）：画在 1/3 分辨率的 SubViewport 里再按最近邻放大（天然像素块、片元数只有全屏的 1/9）。
// mode 0「墨流」：两层域扭曲的值噪声，像墨在水里慢慢化开；mode 1「丝绒」：斜向缓慢起伏的绸缎褶光；mode 2「极光」：竖向帘幕慢慢飘。
// 颜色只用 c0 暗 → c1 中 → c2 亮三档，按 4×4 Bayer 抖动量化（像素画的抖动渐变）；glow 处一团主光（焦点卡包背后），四角压暗。
// detail = 0（最低画质）：只剩一层噪声、不扭曲。
uniform int mode = 0;
uniform vec2 res = vec2(640.0, 360.0);
uniform vec4 c0 : source_color = vec4(0.04, 0.06, 0.11, 1.0);
uniform vec4 c1 : source_color = vec4(0.09, 0.14, 0.24, 1.0);
uniform vec4 c2 : source_color = vec4(0.17, 0.27, 0.4, 1.0);
uniform vec4 glow_col : source_color = vec4(1.0, 0.78, 0.45, 1.0);
uniform vec2 glow = vec2(0.69, 0.47);
uniform float glow_amt = 1.0;
uniform vec2 par = vec2(0.0);
uniform float detail = 1.0;

float hash(vec2 p) {
	p = fract(p * vec2(0.1031, 0.1030));
	p += dot(p, p.yx + 33.33);
	return fract((p.x + p.y) * p.x);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
	float a = 0.5;
	float s = 0.0;
	for (int i = 0; i < 3; i++) {
		s += a * vnoise(p);
		p = p * 2.03 + vec2(3.1, 1.7);
		a *= 0.5;
	}
	return s;
}

float bayer(vec2 p) {
	vec2 q = mod(floor(p), 4.0);
	int i = int(q.x) + int(q.y) * 4;
	float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
	return (m[i] + 0.5) / 16.0;
}

void fragment() {
	vec2 px = floor(UV * res);
	vec2 uv = (px + par) / res.y;   // 按高归一（不拉伸）
	float t = TIME;
	float v;
	if (mode == 1) {
		// 丝绒：斜向的绸缎褶，褶子本身慢慢起伏
		float w = uv.x * 1.3 + uv.y * 0.8;
		float n = detail > 0.5 ? fbm(uv * 1.6 + vec2(t * 0.02, 0.0)) : 0.5;
		v = 0.5 + 0.5 * sin(w * 5.0 + n * 3.5 + t * 0.12);
		v = v * v * 0.8 + n * 0.25;
	} else if (mode == 2) {
		// 极光：竖向帘幕，随高度渐隐
		float n = detail > 0.5 ? fbm(vec2(uv.x * 2.2 + t * 0.03, t * 0.05)) : 0.5;
		float cur = 0.5 + 0.5 * sin(uv.x * 6.0 + n * 6.0 + t * 0.1);
		v = cur * smoothstep(1.05, 0.15, uv.y) * 0.85;
	} else {
		// 墨流：q 扭曲 p，再扭曲一次
		vec2 p = uv * 1.8;
		if (detail > 0.5) {
			vec2 q = vec2(fbm(p + vec2(0.0, t * 0.03)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.025, 0.0)));
			v = fbm(p + 2.2 * q + vec2(t * 0.015, -t * 0.01));
			v = smoothstep(0.25, 0.85, v);
		} else {
			v = vnoise(p * 1.5 + t * 0.03);
		}
	}
	// 主光：焦点背后一团（亮度往外衰减），四角压暗
	vec2 g = (px / res - glow) * vec2(res.x / res.y, 1.0);
	float l = exp(-dot(g, g) * 3.2) * glow_amt;
	vec2 vc = px / res - 0.5;
	float vig = smoothstep(0.85, 0.25, length(vc * vec2(1.0, 1.25)));
	float lum = clamp(v * 0.55 * vig + l * 0.65, 0.0, 1.0);
	// 5 档量化 + 抖动
	float q = floor(lum * 5.0 + bayer(px)) / 5.0;
	vec3 c = q < 0.5 ? mix(c0.rgb, c1.rgb, q * 2.0) : mix(c1.rgb, c2.rgb, (q - 0.5) * 2.0);
	// 主光再染一点暖色（也量化，免得出现平滑渐变）
	float lq = floor(l * 4.0 + bayer(px + 2.0)) / 4.0;
	c += glow_col.rgb * lq * 0.10;
	COLOR = vec4(c, 1.0);
}
