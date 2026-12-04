import { AbsoluteFill, interpolate, useCurrentFrame, spring } from "remotion";
import React from "react";

export const BusinessPromoAd: React.FC = () => {
  const frame = useCurrentFrame();

  // Məhsul qutusunun yumşaq nəfəsalma / böyümə effekti
  const scale = interpolate(frame, [0, 150], [1, 1.05], {
    extrapolateRight: "clamp",
  });

  // Endirim badge-inin gəlişi (spring fizika ilə)
  const badgeSpring = spring({
    frame: frame - 10,
    fps: 30,
    config: { damping: 10, stiffness: 100 },
  });

  // Başlığın yuxarıdan sürüşərək gəlməsi
  const titleY = interpolate(frame, [15, 35], [-30, 0], {
    extrapolateRight: "clamp",
  });
  const titleOpacity = interpolate(frame, [15, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Aşağı düymənin opacity effekti
  const footerOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0a09", overflow: "hidden", fontFamily: "sans-serif" }}>
      
      {/* Arxa fonda zərif qızılı-qəhvəyi işıq parıltısı (Premium kafe ab-havası) */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 40%, rgba(197, 155, 108, 0.15) 0%, rgba(12, 10, 9, 1) 75%)",
        }}
      />

      {/* Yuxarı Xüsusi Təklif Badge-i */}
      <div
        style={{
          position: "absolute",
          top: "140px",
          width: "100%",
          textAlign: "center",
          transform: `scale(${badgeSpring})`,
          zIndex: 10,
        }}
      >
        <span
          style={{
            backgroundColor: "#b91c1c",
            color: "#ffffff",
            padding: "12px 32px",
            borderRadius: "50px",
            fontSize: "24px",
            fontWeight: "800",
            letterSpacing: "2px",
            boxShadow: "0 15px 30px rgba(185, 28, 28, 0.4)",
            textTransform: "uppercase",
          }}
        >
          Xüsusi Təklif
        </span>
      </div>

      {/* Mərkəzi Məhsul / Desert Vitrini (Real şəkil və ya qradiyent qutu) */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "380px",
            height: "460px",
            borderRadius: "32px",
            background: "linear-gradient(135deg, #d4a373 0%, #bc6c25 100%)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.7), inset 0 2px 6px rgba(255,255,255,0.3)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            border: "2px solid rgba(255,255,255,0.15)",
          }}
        >
          {/* Burada real məhsul şəkli və ya ikon ola bilər */}
          <div style={{ fontSize: "64px", marginBottom: "15px" }}>🍰</div>
          <div style={{ color: "#fff", fontSize: "22px", fontWeight: "bold", letterSpacing: "1px" }}>
            PREMIUM Dİzayn
          </div>
          <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "16px", marginTop: "5px" }}>
            Təzə və Ləzzətli
          </div>
        </div>
      </AbsoluteFill>

      {/* Aşağı Mətn və WhatsApp Sifariş Bloku */}
      <div
        style={{
          position: "absolute",
          bottom: "120px",
          width: "100%",
          textAlign: "center",
          opacity: footerOpacity,
          padding: "0 40px",
          zIndex: 10,
        }}
      >
        <div
          style={{
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
          }}
        >
          <h2 style={{ color: "#ffffff", fontSize: "40px", margin: "0 0 12px 0", fontWeight: "800" }}>
            Ən Dadlı Seçimlər
          </h2>
          <p style={{ color: "#d6d3d1", fontSize: "22px", margin: "0 0 30px 0" }}>
            Elə indi sifariş edin, ünvana çatdıraq!
          </p>
        </div>

        <div
          style={{
            backgroundColor: "#22c55e",
            color: "#ffffff",
            padding: "18px 36px",
            borderRadius: "20px",
            fontSize: "22px",
            fontWeight: "bold",
            display: "inline-block",
            boxShadow: "0 15px 35px rgba(34, 197, 94, 0.4)",
            letterSpacing: "0.5px",
          }}
        >
          📲 WhatsApp: +994 (XX) XXX-XX-XX
        </div>
      </div>
    </AbsoluteFill>
  );
};
