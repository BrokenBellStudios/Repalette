import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, instruction } = await req.json();

    if (!imageBase64 || !instruction) {
      return new Response(
        JSON.stringify({ error: "Image and instruction are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a miniature painting recolor specialist. The user will provide an image of a Warhammer miniature (painted or unpainted) and ask you to recolor specific parts. 
    
CRITICAL RULES:
- The user will specify a SPECIFIC PART/AREA of the miniature to recolor. ONLY recolor that exact part/area.
- Do NOT recolor other parts that happen to share the same color. For example, if the user says "make the staff green to blue", ONLY change the staff — do NOT change other green areas like skin, cloth, or gems.
- Think about WHAT OBJECT/PART the user is referring to, not just the color. The instruction is about the PART, not about "all instances of that color".
- Preserve all brush strokes, highlights, shadows, edge highlights, weathering, and painting techniques exactly as they are.
- Preserve the lighting, background, base, and camera angle exactly.
- The result should look like the same photo of the same miniature, just with the specified part recolored.
- Maintain the same level of paint quality, blending, and detail.
- Do NOT change the pose, model, base, or background in any way.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-pro-image-preview",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Recolor this Warhammer miniature: ${instruction}. IMPORTANT: Only change the SPECIFIC PART mentioned — do NOT change other parts even if they share the same color. Keep ALL other details, brush strokes, highlights, shadows, and the background exactly the same.`,
                },
                {
                  type: "image_url",
                  image_url: { url: imageBase64 },
                },
              ],
            },
          ],
          modalities: ["image", "text"],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limited. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits depleted. Please add credits in Settings." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const resultImage = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const resultText = data.choices?.[0]?.message?.content || "";

    if (!resultImage) {
      throw new Error("No image was generated");
    }

    return new Response(
      JSON.stringify({ image: resultImage, message: resultText }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("recolor error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
