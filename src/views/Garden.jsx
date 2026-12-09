import { Img, Eyebrow, Badge, DuePill, Reveal } from "../components/ui.jsx";
import { careOf, relDay, gardenStats } from "../lib.js";
import { ROOM_LABEL } from "../data.js";

export function PlantCard({ plant, weather, onOpen, onWater, onUndoWater, canUndoWater }) {
  const c = careOf(plant, weather);
  return (
    <div className="group rounded-4xl overflow-hidden bg-card border border-line shadow-soft lift">
      <button onClick={() => onOpen(plant)} className="block w-full text-left">
        <Img src={plant.imageUrl} alt={plant.species} ratio="5 / 4" />
      </button>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <button onClick={() => onOpen(plant)} className="text-left min-w-0">
            <h3 className="font-display text-lg font-bold leading-tight truncate">{plant.name}</h3>
            <div className="text-sm text-mute truncate">{plant.species}</div>
          </button>
          <DuePill care={c} relDay={relDay} />
        </div>
        <div className="flex items-center justify-between gap-2 mt-3.5">
          <Badge icon="📍">{ROOM_LABEL[plant.room] ?? plant.room}</Badge>
          <button onClick={() => canUndoWater(plant) ? onUndoWater(plant) : onWater(plant)} className="shrink-0 whitespace-nowrap rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 px-3.5 py-1.5 text-sm font-semibold transition-colors">{canUndoWater(plant) ? "↩︎ 취소" : "💧 물 주기"}</button>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ n, label, tone = "" }) {
  return (
    <div className="bg-card border border-line rounded-4xl px-5 py-4 shadow-soft">
      <div className={`font-display text-3xl font-extrabold leading-none ${tone}`}>{n}</div>
      <div className="text-xs uppercase tracking-wider text-mute mt-1.5">{label}</div>
    </div>
  );
}

function WeatherCard({ weather }) {
  if (!weather) return null; // 아직 불러오는 중
  if (weather.source === "default") {
    return <div className="bg-card border border-line rounded-4xl px-5 py-4 text-sm text-mute">날씨를 불러오지 못해 원래 물 주기로 계산하고 있어요.</div>;
  }
  const { current, today, tomorrow } = weather;
  return (
    <div className="bg-card border border-line rounded-4xl px-5 py-4 shadow-soft">
      <div className="text-xs uppercase tracking-wider text-mute">한동대학교 날씨</div>
      <div className="font-display text-3xl font-extrabold leading-none mt-1.5">{current.temp ?? "-"}°C</div>
      <div className="text-sm text-mute mt-2">
        오늘 비 {today.rainSum ?? 0}mm ({today.rainProb ?? 0}%) · 내일 비 {tomorrow.rainSum ?? 0}mm ({tomorrow.rainProb ?? 0}%)
      </div>
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="inline-block text-xs text-mute underline mt-2">Weather data by Open-Meteo.com</a>
    </div>
  );
}

export default function Garden({ plants, weather, onOpen, onWater, onAdd, onUndoWater, canUndoWater}) {
  const s = gardenStats(plants, weather);
  const due = plants.filter((p) => careOf(p, weather).due).sort((a, b) => careOf(a, weather).daysUntil - careOf(b, weather).daysUntil);

  return (
    <div className="space-y-12">
      {/* today hero */}
      <Reveal>
        <section className="rounded-5xl p-7 sm:p-10 shadow-soft" style={{ background: "linear-gradient(135deg,#235e33,#2f7d43 55%,#4c9a5a)" }}>
          <Eyebrow className="text-brand-100">오늘의 정원</Eyebrow>
          {due.length > 0 ? (
            <>
              <h1 className="font-display text-2xl sm:text-5xl font-extrabold text-paper mt-3 tracking-tight break-keep">물이 필요한 식물 {due.length}개</h1>
              <p className="text-brand-100/90 mt-2 text-lg">물뿌리개 들고 한 바퀴만 돌면 오늘 할 일 끝!</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-7">
                {due.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-2xl p-2.5 pr-3">
                    <button onClick={() => onOpen(p)}><Img src={p.imageUrl} alt="" className="w-12 h-12 rounded-xl shrink-0" /></button>
                    <button onClick={() => onOpen(p)} className="flex-1 min-w-0 text-left">
                      <div className="font-semibold text-paper truncate">{p.name}</div>
                      <div className="text-xs text-brand-100/80 truncate">{p.species}</div>
                    </button>
                    <button onClick={() => canUndoWater(p) ? onUndoWater(p) : onWater(p)} className="rounded-full bg-paper text-brand-700 px-3 py-1.5 text-sm font-bold hover:bg-white transition-colors">{canUndoWater(p) ? "↩︎" : "💧"}</button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-paper mt-3 tracking-tight">오늘의 물 주기 끝! 🌿</h1>
              <p className="text-brand-100/90 mt-2 text-lg">오늘 물 줄 식물이 없어요. 내일 다시 확인하세요.</p>
            </>
          )}
        </section>
      </Reveal>

      <WeatherCard weather={weather} />

      {/* stats */}
      <div className="grid grid-cols-3 gap-4">
        <MiniStat n={s.total} label="전체 식물" />
        <MiniStat n={s.due} label="물 필요" tone={s.due ? "text-rose" : "text-brand-600"} />
        <MiniStat n={s.soon} label="이번 주 예정" tone="text-clay" />
      </div>

      {/* garden grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-3xl font-extrabold">My Garden</h2>
          <button onClick={onAdd} className="bg-ink text-paper rounded-full px-4 py-2 text-sm font-semibold hover:bg-brand-700 transition-colors">+ 식물 추가</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {plants.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 0.04}><PlantCard plant={p} weather={weather} onOpen={onOpen} onWater={onWater} onUndoWater={onUndoWater} canUndoWater={canUndoWater} /></Reveal>)}
        </div>
      </section>
    </div>
  );
}
