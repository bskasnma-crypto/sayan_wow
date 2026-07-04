// common.glsl — shared lighting / color utilities

float fresnel(vec3 viewDir, vec3 normal, float power){
  return pow(1.0 - clamp(dot(viewDir, normal), 0.0, 1.0), power);
}

// Simple analytic rim + key light for a stylised metallic look without
// needing a full PBR pipeline (keeps the shader cheap and fast).
vec3 keyLight(vec3 normal, vec3 lightDir, vec3 lightColor, float intensity){
  float d = max(dot(normal, lightDir), 0.0);
  return lightColor * d * intensity;
}

// Remap a value from one range to another
float remap(float value, float inMin, float inMax, float outMin, float outMax){
  return outMin + (value - inMin) * (outMax - outMin) / (inMax - inMin);
}

vec3 mixGradient(vec3 colorA, vec3 colorB, vec3 colorC, float t){
  float t1 = clamp(t * 2.0, 0.0, 1.0);
  float t2 = clamp(t * 2.0 - 1.0, 0.0, 1.0);
  return mix(mix(colorA, colorB, t1), colorC, t2);
}

// ACES-ish filmic tonemap for punchier highlights on the bloom pass
vec3 tonemapACES(vec3 x){
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0);
}
