import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * Edukasi 3D: dialog Optometris & Pasien tentang alur pemeriksaan mata.
 * 6 adegan x 120 frame = 720 frame, 30 fps, 1080x1920 (vertikal).
 * Tanpa library tambahan: efek 3D memakai CSS 3D (perspective + translateZ).
 */

export const EYE_EXAM_FRAMES = 720;
const SCENE = 120;
const FONT = "'Poppins','Segoe UI',system-ui,sans-serif";
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

type Who = "opt" | "pas";
type PropKind = "intro" | "chart" | "auto" | "trial" | "light" | "resep";
type SceneData = {
  step: string;
  prop: PropKind;
  lines: [{who: Who; text: string}, {who: Who; text: string}];
};

// Jam bicara per adegan (frame lokal)
const LINE_A: [number, number] = [6, 56];
const LINE_B: [number, number] = [64, 112];

const SCENES: SceneData[] = [
  {
    step: "Anamnesis",
    prop: "intro",
    lines: [
      {who: "opt", text: "Halo! Apa keluhan mata Anda hari ini?"},
      {who: "pas", text: "Pandangan jauh saya buram, dan kepala sering pusing."},
    ],
  },
  {
    step: "Tes Ketajaman Penglihatan",
    prop: "chart",
    lines: [
      {who: "opt", text: "Coba baca huruf pada chart ini, mulai dari baris atas."},
      {who: "pas", text: "Baris keempat sudah mulai kabur, Dok."},
    ],
  },
  {
    step: "Autorefraktor",
    prop: "auto",
    lines: [
      {who: "opt", text: "Lihat gambar balon di dalam alat ini. Alat mengukur lensa awal Anda."},
      {who: "pas", text: "Oke, saya lihat lurus dan tidak berkedip."},
    ],
  },
  {
    step: "Refraksi Subjektif",
    prop: "trial",
    lines: [
      {who: "opt", text: "Lebih jelas lensa satu atau lensa dua?"},
      {who: "pas", text: "Lensa dua lebih jelas. Sekarang hurufnya tajam!"},
    ],
  },
  {
    step: "Cek Kesehatan Mata",
    prop: "light",
    lines: [
      {who: "opt", text: "Terakhir, saya cek kesehatan mata dengan senter pen."},
      {who: "pas", text: "Baik, Dok. Apakah mata saya sehat?"},
    ],
  },
  {
    step: "Resep Kacamata",
    prop: "resep",
    lines: [
      {who: "opt", text: "Mata Anda sehat. Ini resepnya, periksa rutin setahun sekali ya."},
      {who: "pas", text: "Terima kasih, Dok! Sekarang semuanya jelas."},
    ],
  },
];

/* ------------------------------ KARAKTER 3D ------------------------------ */

const Character: React.FC<{
  role: Who;
  talking: boolean;
  glasses?: boolean;
}> = ({role, talking, glasses}) => {
  const frame = useCurrentFrame();
  const isOpt = role === "opt";
  const dir = isOpt ? 1 : -1; // arah pandang ke lawan bicara
  const sway = Math.sin(frame / 18 + (isOpt ? 0 : 2)) * 9 + (isOpt ? 16 : -16);
  const bob = Math.sin(frame / 12 + (isOpt ? 0 : 1)) * 5;
  const blink = frame % 96 < 4 ? 0.1 : 1;
  const mouth = talking ? 8 + Math.abs(Math.sin(frame * 0.9)) * 24 : 6;
  const arm = talking ? Math.sin(frame / 5) * 10 : 0;

  const skin = "radial-gradient(circle at 35% 30%, #ffdcbc, #e9a977)";
  const hair = isOpt ? "#3a2a21" : "#1c1c33";

  const eye = (left: number) => (
    <div
      style={{
        position: "absolute",
        left,
        top: 92,
        width: 40,
        height: 46,
        borderRadius: "50%",
        background: "#fff",
        transform: `translateZ(36px) scaleY(${blink})`,
        boxShadow: "inset 0 -4px 6px rgba(0,0,0,.15)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 11 + dir * 6,
          top: 12,
          width: 20,
          height: 22,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #5b8cff, #1b2b6b)",
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: 320,
        height: 560,
        position: "relative",
        transformStyle: "preserve-3d",
        transform: `rotateY(${sway}deg) translateY(${bob}px)`,
      }}
    >
      {/* bayangan lantai */}
      <div
        style={{
          position: "absolute",
          left: 20,
          bottom: -24,
          width: 280,
          height: 50,
          borderRadius: "50%",
          background: "rgba(0,0,0,.28)",
          filter: "blur(8px)",
        }}
      />
      {/* lengan belakang */}
      <div
        style={{
          position: "absolute",
          left: 14,
          bottom: 130,
          width: 58,
          height: 200,
          borderRadius: 30,
          background: isOpt ? "#eef4fb" : "#e8721c",
          transformOrigin: "50% 12%",
          transform: `translateZ(-10px) rotate(${6 - arm}deg)`,
        }}
      />
      {/* badan */}
      <div
        style={{
          position: "absolute",
          left: 50,
          bottom: 0,
          width: 220,
          height: 290,
          borderRadius: "95px 95px 28px 28px",
          background: isOpt
            ? "linear-gradient(160deg,#ffffff,#d6e4f5)"
            : "linear-gradient(160deg,#ffb25e,#e8721c)",
          border: isOpt ? "6px solid #c5d8ee" : "none",
          boxShadow: "inset -18px -10px 28px rgba(0,0,0,.14)",
          transform: "translateZ(0px)",
        }}
      >
        {isOpt && (
          <>
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 0,
                width: 70,
                height: 90,
                background: "#2f7de1",
                clipPath: "polygon(0 0,100% 0,50% 100%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 26,
                top: 120,
                padding: "4px 10px",
                background: "#fff",
                border: "2px solid #2f7de1",
                borderRadius: 8,
                fontSize: 17,
                fontWeight: 700,
                color: "#2f7de1",
                fontFamily: FONT,
              }}
            >
              OPTOMETRIS
            </div>
          </>
        )}
      </div>
      {/* leher */}
      <div
        style={{
          position: "absolute",
          left: 128,
          bottom: 280,
          width: 64,
          height: 50,
          background: "#d99a68",
          borderRadius: 20,
          transform: "translateZ(10px)",
        }}
      />
      {/* kepala */}
      <div
        style={{
          position: "absolute",
          left: 62,
          top: 40,
          width: 196,
          height: 212,
          borderRadius: "50% 50% 46% 46%",
          background: skin,
          transformStyle: "preserve-3d",
          transform: "translateZ(30px)",
          boxShadow: "inset -14px -12px 24px rgba(120,60,20,.22)",
        }}
      >
        {/* rambut */}
        <div
          style={{
            position: "absolute",
            left: -8,
            top: -14,
            width: 212,
            height: 100,
            borderRadius: "110px 110px 40px 40px",
            background: hair,
            transform: "translateZ(44px)",
          }}
        />
        {!isOpt && (
          <div
            style={{
              position: "absolute",
              left: -14,
              top: 40,
              width: 224,
              height: 150,
              borderRadius: "40px 40px 70px 70px",
              background: hair,
              transform: "translateZ(-6px)",
            }}
          />
        )}
        {eye(34)}
        {eye(120)}
        {/* alis */}
        {[40, 124].map((l) => (
          <div
            key={l}
            style={{
              position: "absolute",
              left: l,
              top: 78,
              width: 34,
              height: 7,
              borderRadius: 6,
              background: hair,
              transform: `translateZ(40px) rotate(${talking ? -4 : 0}deg)`,
            }}
          />
        ))}
        {/* pipi */}
        {[18, 150].map((l) => (
          <div
            key={l}
            style={{
              position: "absolute",
              left: l,
              top: 142,
              width: 30,
              height: 18,
              borderRadius: "50%",
              background: "rgba(255,120,120,.35)",
              transform: "translateZ(34px)",
            }}
          />
        ))}
        {/* mulut */}
        <div
          style={{
            position: "absolute",
            left: 74,
            top: 158,
            width: 48,
            height: mouth,
            borderRadius: "6px 6px 30px 30px",
            background: "#7a1f2b",
            transform: "translateZ(38px)",
          }}
        />
        {/* kacamata (muncul di akhir untuk pasien) */}
        {glasses && !isOpt && (
          <div style={{transform: "translateZ(52px)"}}>
            {[22, 108].map((l) => (
              <div
                key={l}
                style={{
                  position: "absolute",
                  left: l,
                  top: 82,
                  width: 66,
                  height: 62,
                  borderRadius: 18,
                  border: "6px solid #1f1f1f",
                  background: "rgba(150,200,255,.25)",
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: 86,
                top: 104,
                width: 26,
                height: 6,
                background: "#1f1f1f",
              }}
            />
          </div>
        )}
      </div>
      {/* lengan depan */}
      <div
        style={{
          position: "absolute",
          right: 14,
          bottom: 130,
          width: 58,
          height: 200,
          borderRadius: 30,
          background: isOpt ? "#ffffff" : "#ff9a3c",
          border: isOpt ? "4px solid #c5d8ee" : "none",
          transformOrigin: "50% 12%",
          transform: `translateZ(50px) rotate(${(isOpt ? -34 : -8) + arm}deg)`,
        }}
      />
    </div>
  );
};

/* ------------------------------ PROP ADEGAN ------------------------------ */

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 32,
  boxShadow: "0 24px 60px rgba(20,40,90,.28)",
  fontFamily: FONT,
};

const PropView: React.FC<{kind: PropKind}> = ({kind}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 14}});

  if (kind === "intro") {
    const look = Math.sin(frame / 14) * 18;
    return (
      <div style={{transform: `scale(${pop}) rotateY(${look / 3}deg)`}}>
        <div
          style={{
            width: 360,
            height: 200,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 20px 50px rgba(20,40,90,.3), inset 0 -10px 20px rgba(0,0,0,.1)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 120 + look,
              top: 30,
              width: 140,
              height: 140,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 30%, #6fa0ff, #17307a)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 42,
                top: 42,
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "#050814",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 28,
                top: 24,
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "rgba(255,255,255,.85)",
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (kind === "chart") {
    const rows = [
      ["E", 92],
      ["F P", 72],
      ["T O Z", 54],
      ["L P E D", 40],
      ["P E C F D", 28],
    ] as const;
    const active = Math.floor(interpolate(frame, [10, 100], [0, 3.99], clamp));
    return (
      <div style={{...card, width: 360, padding: 24, transform: `scale(${pop}) rotateY(-8deg)`}}>
        {rows.map(([t, size], i) => (
          <div
            key={i}
            style={{
              textAlign: "center",
              fontSize: size,
              fontWeight: 800,
              lineHeight: 1.2,
              color: "#111",
              borderRadius: 12,
              outline: i === active ? "4px solid #22c55e" : "4px solid transparent",
              marginBottom: 6,
              letterSpacing: 4,
            }}
          >
            {t}
          </div>
        ))}
      </div>
    );
  }

  if (kind === "auto") {
    const scan = interpolate(frame % 50, [0, 25, 50], [0, 100, 0]);
    const show = frame > 60;
    return (
      <div style={{transform: `scale(${pop}) rotateY(-10deg)`, width: 420}}>
        <div
          style={{
            height: 170,
            borderRadius: 40,
            background: "linear-gradient(160deg,#4b5a75,#1f2a40)",
            position: "relative",
            boxShadow: "0 24px 60px rgba(20,40,90,.35)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 130,
              top: 25,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "radial-gradient(circle,#9be7ff,#1c5fb8 70%)",
              boxShadow: "0 0 40px #5ec8ff",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${scan}%`,
                height: 6,
                background: "rgba(255,255,255,.9)",
              }}
            />
          </div>
          <div style={{position: "absolute", right: 24, top: 24, fontSize: 40}}>🎈</div>
        </div>
        <div style={{width: 80, height: 60, margin: "0 auto", background: "#2a3550"}} />
        <div style={{width: 300, height: 26, margin: "0 auto", borderRadius: 14, background: "#2a3550"}} />
        {show && (
          <div
            style={{
              ...card,
              marginTop: 18,
              padding: "10px 20px",
              fontSize: 30,
              fontWeight: 700,
              color: "#1c5fb8",
              textAlign: "center",
            }}
          >
            SPH −1.75 · CYL −0.25
          </div>
        )}
      </div>
    );
  }

  if (kind === "trial") {
    const values = ["−1.25", "−1.50", "−1.75"];
    const idx = Math.min(2, Math.floor(frame / 40));
    const choice = frame < 60 ? 1 : 2;
    return (
      <div style={{transform: `scale(${pop}) rotateY(-8deg)`, width: 440}}>
        <div style={{display: "flex", justifyContent: "center", gap: 36}}>
          {[0, 1].map((k) => (
            <div
              key={k}
              style={{
                width: 170,
                height: 170,
                borderRadius: "50%",
                border: "16px solid #3b4254",
                background: "rgba(130,190,255,.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT,
                fontSize: 38,
                fontWeight: 800,
                color: "#16306b",
              }}
            >
              {values[idx]}
            </div>
          ))}
        </div>
        <div style={{display: "flex", justifyContent: "center", gap: 30, marginTop: 24}}>
          {[1, 2].map((n) => (
            <div
              key={n}
              style={{
                ...card,
                width: 150,
                padding: "12px 0",
                textAlign: "center",
                fontSize: 32,
                fontWeight: 800,
                color: choice === n ? "#fff" : "#16306b",
                background: choice === n ? "#22c55e" : "#fff",
              }}
            >
              Lensa {n}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "light") {
    const pulse = 0.55 + Math.sin(frame / 5) * 0.25;
    return (
      <div style={{transform: `scale(${pop})`, position: "relative", width: 480, height: 220}}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 96,
            width: 120,
            height: 30,
            borderRadius: 15,
            background: "linear-gradient(#e9eef7,#9aa7bd)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 20,
            width: 220,
            height: 180,
            background: `linear-gradient(90deg, rgba(255,240,150,${pulse}), rgba(255,240,150,0))`,
            clipPath: "polygon(0 50%,100% 0,100% 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 10,
            top: 50,
            width: 150,
            height: 120,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 16px 40px rgba(20,40,90,.3)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 44,
              top: 26,
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "radial-gradient(circle,#050814 0 30%,#3d78f0 31%)",
              transform: `scale(${1 - (pulse - 0.3) * 0.5})`,
            }}
          />
        </div>
      </div>
    );
  }

  // resep
  const check = spring({frame: frame - 30, fps, config: {damping: 10}});
  return (
    <div style={{...card, width: 400, padding: 28, transform: `scale(${pop}) rotateY(-8deg)`}}>
      <div style={{fontSize: 30, fontWeight: 800, color: "#16306b", marginBottom: 14}}>
        RESEP KACAMATA
      </div>
      {[
        ["OD (kanan)", "SPH −1.75"],
        ["OS (kiri)", "SPH −1.50"],
      ].map(([a, b]) => (
        <div
          key={a}
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 28,
            padding: "10px 0",
            borderBottom: "2px dashed #d5dcea",
            color: "#222",
          }}
        >
          <span>{a}</span>
          <b>{b}</b>
        </div>
      ))}
      <div
        style={{
          marginTop: 18,
          width: 70,
          height: 70,
          borderRadius: "50%",
          background: "#22c55e",
          color: "#fff",
          fontSize: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${Math.max(0, check)})`,
        }}
      >
        ✓
      </div>
    </div>
  );
};

/* ------------------------------ SUBTITLE PER KATA ------------------------------ */

const Subtitle: React.FC<{text: string; who: Who; range: [number, number]}> = ({
  text,
  who,
  range,
}) => {
  const frame = useCurrentFrame();
  const [start, end] = range;
  const words = text.split(" ");
  const per = (end - start) / words.length;
  const opacity = interpolate(frame, [start - 3, start + 3, end, end + 4], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        opacity,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          fontSize: 30,
          fontWeight: 700,
          color: who === "opt" ? "#7fb6ff" : "#ffb86b",
          marginBottom: 8,
          letterSpacing: 2,
        }}
      >
        {who === "opt" ? "OPTOMETRIS" : "PASIEN"}
      </div>
      <div style={{fontSize: 56, fontWeight: 800, lineHeight: 1.25, color: "#fff"}}>
        {words.map((w, i) => {
          const on = frame >= start + i * per;
          const current = on && frame < start + (i + 1) * per;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: 14,
                color: on ? "#ffe45e" : "rgba(255,255,255,.75)",
                transform: `scale(${current ? 1.12 : 1})`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------ ADEGAN ------------------------------ */

const SceneView: React.FC<{data: SceneData; index: number}> = ({data, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 16}});
  const fadeOut = interpolate(frame, [SCENE - 6, SCENE], [1, 0], clamp);
  const cam = interpolate(frame, [0, SCENE], [-5, 5]);
  const activeIdx = frame < 60 ? 0 : 1;
  const speaker = data.lines[activeIdx].who;
  const talking =
    (activeIdx === 0 && frame >= LINE_A[0] && frame <= LINE_A[1]) ||
    (activeIdx === 1 && frame >= LINE_B[0] && frame <= LINE_B[1]);

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      {/* header & progres */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 60,
          right: 60,
          fontFamily: FONT,
          transform: `translateY(${(1 - enter) * -40}px)`,
        }}
      >
        <div style={{display: "flex", gap: 12, marginBottom: 22}}>
          {SCENES.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 12,
                borderRadius: 6,
                background: i <= index ? "#ffe45e" : "rgba(255,255,255,.3)",
              }}
            />
          ))}
        </div>
        <div style={{color: "#cfe3ff", fontSize: 32, fontWeight: 600}}>
          Langkah {index + 1} dari {SCENES.length}
        </div>
        <div style={{color: "#fff", fontSize: 64, fontWeight: 800, lineHeight: 1.1}}>
          {data.step}
        </div>
      </div>

      {/* panggung 3D */}
      <div
        style={{
          position: "absolute",
          top: 400,
          left: 0,
          width: 1080,
          height: 900,
          perspective: 1400,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateY(${cam}deg)`,
          }}
        >
          {/* lantai */}
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              bottom: 10,
              height: 220,
              borderRadius: "50%",
              background: "radial-gradient(ellipse, rgba(255,255,255,.35), rgba(255,255,255,0) 70%)",
              transform: "translateZ(-40px)",
            }}
          />
          {/* alat peraga */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 40,
              display: "flex",
              justifyContent: "center",
              transform: "translateZ(40px)",
            }}
          >
            <PropView kind={data.prop} />
          </div>
          {/* karakter */}
          <div style={{position: "absolute", left: 10, bottom: 40, transform: `translateX(${(1 - enter) * -300}px)`}}>
            <Character role="opt" talking={talking && speaker === "opt"} />
          </div>
          <div style={{position: "absolute", right: 10, bottom: 40, transform: `translateX(${(1 - enter) * 300}px)`}}>
            <Character role="pas" talking={talking && speaker === "pas"} glasses={index === SCENES.length - 1} />
          </div>
        </div>
      </div>

      {/* subtitle */}
      <div style={{position: "absolute", left: 60, right: 60, top: 1380, height: 400}}>
        <div
          style={{
            position: "absolute",
            inset: -30,
            borderRadius: 48,
            background: "rgba(8,18,50,.55)",
          }}
        />
        <div style={{position: "absolute", inset: 0}}>
          <Subtitle text={data.lines[0].text} who={data.lines[0].who} range={LINE_A} />
          <Subtitle text={data.lines[1].text} who={data.lines[1].who} range={LINE_B} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------ KOMPOSISI UTAMA ------------------------------ */

export const EyeExamDialog3D: React.FC = () => {
  const frame = useCurrentFrame();
  const hue = interpolate(frame, [0, EYE_EXAM_FRAMES], [0, 40]);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, hsl(${215 + hue},70%,38%), hsl(${230 + hue},65%,18%))`,
        fontFamily: FONT,
      }}
    >
      {SCENES.map((s, i) => (
        <Sequence key={i} from={i * SCENE} durationInFrames={SCENE}>
          <SceneView data={s} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
