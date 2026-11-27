shader_type canvas_item;
// 精灵卡（照 Balatro 小丑牌的手感自己写的，没有拷原版代码）。
// 顶点：把卡当成一张绕中心转动的平面做透视投影——光标按下去的那一侧往里沉、对侧翘起来（Balatro 的悬停手感）；
//       每一层有自己的深度 depth（画框底纹最深、精灵次之、卡身在 0、出框的精灵在卡面前面），转动时自然错开 = 视差。
// 片元：按「版本」做闪卡，全部按美术像素格取样（保持像素感），闪光的位置跟着倾斜角走（像真闪卡转动时的反光）：
//       1 罕见 = 一道淡淡的反光；2 稀有 = 银蓝金属 foil；3 史诗 = 彩虹 holo + 菱格；4 传说 = 多彩（色相流转）；
//       5 远古 = 多彩 + 闪粉 + 边框流光。

uniform vec2 card_size = vec2(150.0, 210.0);
uniform vec2 tilt = vec2(0.0);      // 弧度：x 绕竖轴（左右翻），y 绕横轴（上下翻）
uniform float depth = 0.0;          // 这一层离卡面的距离（像素，负 = 在卡面后面）
uniform float persp = 1100.0;       // 视距（像素），越小透视越夸张
uniform int part = 2;               // 0 画框底纹  1 精灵  2 卡身
uniform int edition = 0;
uniform vec4 inner = vec4(0.0);     // 卡身层：卡面内框（x, y, w, h），框外才是稀有度色框
uniform vec2 grid_origin = vec2(0.0);
uniform float cell = 3.0;           // 美术像素大小（屏幕像素）
uniform float seed = 0.0;
uniform float hover = 0.0;          // 0 平放 → 1 悬停中

varying vec2 lp;

vec3 to_hsv(vec3 c) {
	float mx = max(c.r, max(c.g, c.b));
	float mn = min(c.r, min(c.g, c.b));
	float d = mx - mn;
	float h = 0.0;
	if (d > 0.00001) {
		if (mx == c.r) {
			h = mod((c.g - c.b) / d, 6.0);
		} else if (mx == c.g) {
			h = (c.b - c.r) / d + 2.0;
		} else {
			h = (c.r - c.g) / d + 4.0;
		}
		h /= 6.0;
	}
	return vec3(h, mx > 0.0 ? d / mx : 0.0, mx);
}

vec3 to_rgb(vec3 c) {
	vec3 k = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
	return c.z * mix(vec3(1.0), k, c.y);
}

float cell_hash(vec2 p) {
	p = fract(p * vec2(0.1031, 0.1030));
	p += dot(p, p.yx + 33.33);
	return fract((p.x + p.y) * p.x);
}

void vertex() {
	lp = VERTEX;
	vec2 c = card_size * 0.5;
	vec3 p = vec3(VERTEX - c, depth);
	float ca = cos(tilt.x);
	float sa = sin(tilt.x);
	p = vec3(p.x * ca + p.z * sa, p.y, -p.x * sa + p.z * ca);
	float cb = cos(tilt.y);
	float sb = sin(tilt.y);
	p = vec3(p.x, p.y * cb - p.z * sb, p.y * sb + p.z * cb);
	VERTEX = c + p.xy * (persp / max(persp - p.z, 1.0));
}

void fragment() {
	vec4 col = COLOR;
	if (edition > 0 && col.a > 0.01) {
		vec2 gi = floor((lp - grid_origin) / cell);
		vec2 uv = ((gi + 0.5) * cell + grid_origin) / card_size;
		vec2 L = tilt / 0.35;
		// 闪光相位：平时随时间慢慢走，一倾斜就大幅走
		float ph = seed + TIME * 0.12 + L.x * 1.4 - L.y * 0.9;
		float ring = 1.0;
		if (part == 2) {
			vec2 a = step(inner.xy, lp) * step(lp, inner.xy + inner.zw);
			ring = 1.0 - a.x * a.y;
		}
		vec3 c = col.rgb;
		float lum = dot(c, vec3(0.299, 0.587, 0.114));
		// 一道斜向的反光带（像光打在卡面上），位置跟着倾斜走，分 3 档保持像素感
		float d = dot(uv - 0.5, vec2(0.62, 0.78)) + L.x * 0.42 + L.y * 0.36 - sin(TIME * 0.35 + seed) * 0.08;
		float band = 1.0 - smoothstep(0.0, 0.1 + 0.04 * hover, abs(d));
		band = floor(band * 3.0 + 0.5) / 3.0;
		float glare = (part == 2 ? mix(0.06, 0.12, hover) : 0.2) * band;
		// 一张起伏的场（几道正弦叠起来），给 holo / 多彩用
		float field = sin(uv.x * 7.0 + ph * 2.1) + sin(uv.y * 5.5 - ph * 1.6 + uv.x * 2.5)
			+ sin(length((uv - 0.5) * vec2(1.0, 1.35)) * 13.0 - ph * 2.6);
		if (edition == 1) {
			c += vec3(glare * 1.4) * (part == 1 ? 0.5 : 1.0);
		} else if (edition == 2) {
			// foil：银蓝金属 + 一圈圈随倾斜移动的亮环
			vec2 q = (uv - 0.5 + L * 0.18) * vec2(card_size.x / card_size.y, 1.0);
			float rings = sin(length(q) * 46.0 - ph * 5.0) * 0.5 + 0.5;
			rings = floor(smoothstep(0.55, 1.0, rings) * 3.0) / 3.0;
			float streak = floor(smoothstep(0.6, 1.0, sin(dot(q, vec2(9.0, -14.0)) + ph * 3.0) * 0.5 + 0.5) * 2.0) / 2.0;
			vec3 metal = vec3(lum) * vec3(0.78, 0.9, 1.15) + vec3(0.04, 0.08, 0.16);
			vec3 shine = vec3(0.55, 0.78, 1.0) * (rings * 0.42 + streak * 0.25);
			if (part == 1) {
				c = c + shine * 0.45 + glare;
			} else {
				c = mix(c, metal, 0.62 * ring) + shine * ring + glare;
			}
		} else if (edition == 3) {
			// holo：彩虹按场流动 + 斜着的菱格线
			float hue = fract(field * 0.16 + uv.y * 0.45 - uv.x * 0.2 + ph * 0.22);
			vec3 rb = to_rgb(vec3(hue, 0.6, 1.0));
			float lat = (mod(gi.x + gi.y, 7.0) < 1.0 || mod(gi.x - gi.y, 7.0) < 1.0) ? 1.0 : 0.0;
			if (part == 1) {
				c = mix(c, c * 0.6 + rb * 0.55, 0.25) + glare;
			} else {
				c = mix(c, c * 0.45 + rb * (0.45 + lum * 0.4), 0.7 * ring) + rb * lat * 0.22 * ring + glare;
			}
		} else {
			// 多彩（polychrome）：整个色相跟着场和倾斜流转，饱和度拉起来
			vec3 h = to_hsv(c);
			h.x = fract(h.x + field * 0.13 + ph * 0.3 + uv.y * 0.25);
			h.y = clamp(max(h.y, 0.42) * 1.2, 0.0, 0.85);
			h.z = max(h.z, 0.25);
			float amt = part == 1 ? 0.7 : (part == 0 ? 0.9 : ring);
			c = mix(c, to_rgb(h), amt) + glare;
			if (edition >= 5) {
				// 远古：边框一圈彩虹流光
				if (part == 2 && ring > 0.5) {
					float fh = fract((uv.x + uv.y) * 0.9 - TIME * 0.35 + seed);
					c = mix(c, to_rgb(vec3(fh, 0.62, 1.0)) * (0.62 + lum * 0.5), 0.8);
				}
			}
			// 闪粉：随机的美术像素一闪一闪（远古多、传说少）
			float hs = cell_hash(gi + floor(seed * 13.0));
			float th = edition >= 5 ? 0.955 : 0.982;
			if (hs > th && (part != 2 || ring > 0.5)) {
				float tw = pow(max(0.0, sin(TIME * 2.6 + hs * 61.0 + L.x * 3.0)), 10.0);
				c += vec3(1.0, 0.97, 0.85) * tw * 0.95;
			}
		}
		col.rgb = c;
	}
	COLOR = col;
}
