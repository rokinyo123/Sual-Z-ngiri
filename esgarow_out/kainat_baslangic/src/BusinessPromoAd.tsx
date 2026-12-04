import { AbsoluteFill, interpolate, useCurrentFrame, spring } from "remotion";
import React from "react";

export const BusinessPromoAd: React.FC = () => {
  const frame = useCurrentFrame();

  // 1. Giriş animasiyası (Məhsulun zərif yaxınlaşması)
  const scale = interpolate(frame, [0, 150], [1, 1.08], {
    extrapolateRight: "clamp",
  });

  // 2. Endirim / Başlıq badge-inin gəlişi
  const badgeSpring = spring({
    frame: frame - 15,
    fps: 30,
    config: { damping: 12 },
  });

  // 3. Qiymət və düymənin çıxması
  const textOpacity = interpolate(frame, [30, 45], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b0f", overflow: "hidden" }}>
      {/* Arxa fon simulyasiyası / Məhsul qatı */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          background: "radial-gradient(circle at center, #2a1b15 0%, #0b0b0f 70%)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Məhsul qutu/şəkil yeri (buraya istənilən məhsul şəkli qoyulacaq) */}
        <div
          style={{
            width: "320px",
            height: "320px",
            borderRadius: "24px",
            backgroundColor: "#d4a373",
            boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "24px",
            color: "#fff",
            fontWeight: "bold",
          }}
        >
          [ Məhsul Şəkli ]
        </div>
      </AbsoluteFill>

      {/* Yuxarı Xüsusi Təklif Badge-i */}
      <div
        style={{
          position: "absolute",
          top: "120px",
          width: "100%",
          textAlign: "center",
          transform: `scale(${badgeSpring})`,
        }}
      >
        <span
          style={{
            backgroundColor: "#d90429",
            color: "#fff",
            padding: "10px 28px",
            borderRadius: "50px",
            fontSize: "22px",
            fontWeight: "bold",
            letterSpacing: "1px",
            boxShadow: "0 10px 20px rgba(217, 4, 41, 0.4)",
          }}
        >
          XÜSUSİ ENDİRİM!
        </span>
      </div>

      {/* Aşağı Mətn və WhatsApp Sifariş Bloku */}
      <div
        style={{
          position: "absolute",
          bottom: "100px",
          width: "100%",
          textAlign: "center",
          opacity: textOpacity,
          padding: "0 40px",
        }}
      >
        <h2 style={{ color: "#fff", fontSize: "36px", margin: "0 0 10px 0", fontFamily: "sans-serif" }}>
          Təzə və Dadlı Seçimlər
        </h2>
        <p style={{ color: "#adb5bd", fontSize: "20px", margin: "0 0 25px 0" }}>
          Elə indi sifariş et, ünvana çatdıraq!
        </p>
        <div
          style={{
            backgroundColor: "#25d366",
            color: "#fff",
            padding: "16px 32px",
            borderRadius: "16px",
            fontSize: "20px",
            fontWeight: "bold",
            display: "inline-block",
            boxShadow: "0 10px 25px rgba(37, 211, 102, 0.3)",
          }}
        >
          WhatsApp ilə Sifariş: +994 (...)
        </div>
      </div>
    </AbsoluteFill>
  );
};
