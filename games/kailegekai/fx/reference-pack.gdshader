shader_type canvas_item;
// 卡包：按贴图像素取整的效果，保证效果本身也是像素块。
// mode 0 一档 / 芽：什么都不加；1 二档：偶尔一道很淡的反光；2 三档：一道亮光定时扫过；
// 3 四档（金）：扫光 + 金粉闪；4 五档（彩虹）：彩虹流光（保亮度换色相）+ 扫光。
// flash：被砸时整体泛白；dissolve：开包时像素块烧掉（边上亮一圈）。
// stage / damage：损坏分三档（pack.gd 按「还差几下」算 stage），档内按 damage（伤害 / 血量）再长一点，见 wreck()。
uniform int mode = 0;
uniform float damage = 0.0;
uniform int stage = 0;
uniform vec4 glow : source_color = vec4(1.0, 0.92, 0.6, 1.0);
uniform float flash = 0.0;
uniform float dissolve = 0.0;
uniform float seed = 0.0;
uniform vec4 burn : source_color = vec4(1.0, 0.9, 0.5, 1.0);

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7)) + seed * 13.7) * 43758.5453);
}

vec3 hue_rot(vec3 c, float a) {
	const vec3 k = vec3(0.57735);
	float ca = cos(a);
	return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca);
}

float h2(vec2 p, float k) {
	return fract(sin(dot(p + vec2(k * 3.17, k * 1.91), vec2(41.3, 289.1)) + seed * 7.31) * 24634.6345);
}

// 点到线段的距离 + 在线段上的位置
vec2 seg(vec2 p, vec2 a, vec2 b) {
	vec2 ab = b - a;
	float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.001), 0.0, 1.0);
	return vec2(length(p - a - ab * t), t);
}

// 损坏三档（stage）：1 一道大裂口（越打越长、旁边裂出小缝）→ 2 大面积撕开、露出里面一摞卡（越打越宽）
//   → 3 再一下就开：裂口里透出强光、四周裂出发光缝（包身鼓起、颤由 pack.gd 做）
vec3 wreck(vec3 c, vec2 tp, vec2 ts, float d, float t) {
	vec2 q = tp + 0.5;
	if (fract(seed * 0.37) > 0.5) {
		q.x = ts.x - q.x;
	}
	vec2 A = vec2(0.18, 0.28) * ts;
	vec2 B = vec2(0.84, 0.80) * ts;
	vec2 ab = B - A;
	float L = length(ab);
	vec2 dir = ab / L;
	vec2 nrm = vec2(-dir.y, dir.x);
	vec2 rel = q - A;
	float along = dot(rel, dir);
	float len = L * (stage >= 2 ? 1.0 : mix(0.55, 1.0, clamp(d / 0.45, 0.0, 1.0)));
	float jag = (h2(vec2(floor(along / 3.0), 1.0), 3.0) - 0.5) * 2.6;
	float perp = dot(rel, nrm) - jag;
	float taper = clamp(min(along, len - along) / 6.0, 0.0, 1.0);
	float w = 0.6;
	if (stage >= 2) {
		w = 1.5 + clamp((d - 0.45) / 0.55, 0.0, 1.0) * 5.0;
	}
	if (stage >= 3) {
		w = max(w, 3.6);
	}
	float ww = stage >= 2 ? w * (0.3 + 0.7 * taper) : w;
	float rag = stage >= 2 ? (h2(floor(q), 4.0) - 0.5) * 1.4 : 0.0;
	float pulse = 0.82 + 0.18 * sin(t * 12.0);
	if (along > -0.5 && along < len + 0.5) {
		float ap = abs(perp) + rag;
		if (ap < ww) {
			if (stage >= 3) {
				return mix(glow.rgb, vec3(1.0), step(ap, ww * 0.5) * 0.85) * pulse + vec3(0.1);
			} else if (stage >= 2) {
				// 里面的一摞卡：米白卡边 + 暗线，靠边处是阴影
				vec3 inner = mod(q.y + q.x * 0.3, 3.0) < 1.0 ? vec3(0.73, 0.66, 0.54) : vec3(0.95, 0.91, 0.80);
				inner = mix(inner, glow.rgb, 0.18);
				return ap > ww - 1.2 ? inner * 0.45 : inner;
			}
			return vec3(0.06, 0.05, 0.05);
		} else if (ap < ww + 1.0) {
			// 裂口边：一边翻起的箔亮、一边阴影
			c = perp > 0.0 ? c * 0.4 : mix(c, vec3(1.0), 0.5);
		}
	}
	// 从主裂口裂出去的小缝：越打越多越长；第 3 档里面发光
	for (int i = 0; i < 4; i++) {
		float fi = float(i);
		float th = 0.1 + fi * 0.16;
		if (d < th && stage < 3) {
			break;
		}
		vec2 o = A + dir * len * (0.25 + 0.17 * fi);
		float ang = (mod(fi, 2.0) < 1.0 ? 1.0 : -1.0) * (0.9 + 0.5 * h2(vec2(fi, 2.0), 5.0));
		vec2 bd = vec2(dir.x * cos(ang) - dir.y * sin(ang), dir.x * sin(ang) + dir.y * cos(ang));
		float bl = (stage >= 3 ? 9.0 : 3.0 + clamp((d - th) / 0.3, 0.0, 1.0) * 6.0) + h2(vec2(fi, 3.0), 5.0) * 3.0;
		vec2 r2 = q - o;
		float al = dot(r2, bd);
		if (al > 0.0 && al < bl) {
			float pj = dot(r2, vec2(-bd.y, bd.x)) - (h2(vec2(floor(al / 2.0), fi), 6.0) - 0.5) * 1.6;
			if (abs(pj) < 0.6) {
				c = stage >= 3 ? glow.rgb * pulse + vec3(0.15) : vec3(0.08, 0.06, 0.06);
			}
		}
	}
	// 第 3 档：整包被里面的光照亮一层
	if (stage >= 3) {
		c = mix(c, glow.rgb, 0.12 * pulse);
	}
	return c;
}

void fragment() {
	vec4 c = COLOR;
	vec2 tp = floor(UV / TEXTURE_PIXEL_SIZE);
	float t = TIME + seed * 7.0;
	float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
	if (mode >= 1) {
		float period = mode == 1 ? 6.0 : (mode == 2 ? 2.8 : 2.2);
		float pos = mod(t, period) / period * 140.0 - 30.0;
		float d = tp.x + tp.y * 0.55 - pos;
		float band = step(abs(d), mode == 1 ? 1.0 : 2.5);
		float k = mode == 1 ? 0.18 : 0.42;
		if (mode == 3) {
			// 金：亮部一闪一闪的金粉
			float tw = hash(floor(tp) + floor(t * 3.0));
			c.rgb = mix(c.rgb, vec3(1.0, 0.98, 0.85), step(0.985, tw) * smoothstep(0.5, 0.8, lum) * 0.8);
		}
		if (mode == 4) {
			float a = (tp.x + tp.y) * 0.09 + t * 1.2;
			vec3 p = hue_rot(c.rgb, a);
			c.rgb = mix(c.rgb, p, 0.6 * smoothstep(0.4, 0.75, lum));
		}
		c.rgb = mix(c.rgb, vec3(1.0), band * k);
	}
	if (stage > 0 && c.a > 0.5) {
		c.rgb = wreck(c.rgb, tp, 1.0 / TEXTURE_PIXEL_SIZE, damage, t);
	}
	c.rgb = mix(c.rgb, vec3(1.0), flash);
	if (dissolve > 0.0) {
		float h = hash(floor(tp / 2.0));
		if (h < dissolve) {
			discard;
		}
		if (h < dissolve + 0.08) {
			c.rgb = burn.rgb;
		}
	}
	COLOR = c;
}
