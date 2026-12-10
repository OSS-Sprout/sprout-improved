import { Img, Eyebrow, DuePill, Reveal } from "../components/ui.jsx";
import { careOf, relDay, bucketBySchedule, gardenStats } from "../lib.js";
import { ROOM_LABEL } from "../data.js";

function Row({ plant, weather, onOpen, onWater, onUndoWater, canUndoWater }) {
  const c = careOf(plant, weather);
  return (
    <div className="flex items-center gap-3 sm:gap-4 bg-card border border-line rounded-2xl p-3 shadow-soft">
      <button onClick={() => onOpen(plant)} className="shrink-0"><Img src={plant.imageUrl} alt="" className="w-14 h-14 rounded-xl" /></button>
      <button onClick={() => onOpen(plant)} className="flex-1 text-left min-w-0">
        <div className="font-semibold break-words">{plant.name} <span className="text-mute font-normal">· {plant.species}</span></div>
        <div className="text-sm text-mute truncate">{ROOM_LABEL[plant.room] ?? plant.room} · {c.interval}일마다</div>
      </button>
      
      <div className="hidden sm:block shrink-0">
        <DuePill care={c} relDay={relDay} />      
      </div>

      <button onClick={() => canUndoWater(plant) ? onUndoWater(plant) : onWater(plant)} className="rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 px-3.5 py-1.5 text-sm font-semibold transition-colors shrink-0 whitespace-nowrap">{canUndoWater(plant) ? "↩︎ 취소" : "💧 물 주기"}</button>
    </div>
  );
}

function Section({ title, hint, plants, weather, onOpen, onWater, accent, onUndoWater, canUndoWater }) {
  if (!plants.length) return null;
  return (
    <Reveal>
      <section>
        <div className="flex items-baseline gap-3 mb-3">
          <h2 className="font-display text-2xl font-extrabold flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />{title}</h2>
          <span className="text-mute">{plants.length}</span>
          {hint && <span className="text-sm text-mute ml-auto">{hint}</span>}
        </div>
        <div className="space-y-2.5">
          {plants.map((p) => <Row key={p.id} plant={p} weather={weather} onOpen={onOpen} onWater={onWater} onUndoWater={onUndoWater} canUndoWater={canUndoWater}/>)}
        </div>
      </section>
    </Reveal>
  );
}

export default function Schedule({ plants, weather, onOpen, onWater, onUndoWater, canUndoWater }) {
  const b = bucketBySchedule(plants, weather);
  const s = gardenStats(plants, weather);

  return (
    <div className="space-y-10">
      <header className="pt-4">
        <Eyebrow>Care schedule</Eyebrow>
        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold mt-4 tracking-tight break-keep">물 주는 날을 놓치지 마세요.</h1>
        <p className="text-mute mt-4 text-sm sm:text-lg max-w-xl break-keep leading-relaxed">물 줄 날짜 순서로 정리했어요. 물을 주고 💧를 누르면 일정이 다시 정렬돼요.</p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        {[["전체 식물", s.total, ""], ["지금 물 필요", s.due, s.due ? "text-rose" : "text-brand-600"], ["이번 주 예정", s.soon, "text-clay"]].map(([l, n, tone]) => (
          <div key={l} className="bg-card border border-line rounded-4xl px-3 sm:px-5 py-4 shadow-soft min-w-0">
            <div className={`font-display text-3xl font-extrabold leading-none ${tone}`}>{n}</div>
            <div className="text-xs uppercase tracking-wider text-mute mt-1.5 break-keep">{l}</div>
          </div>
        ))}
      </div>

      {b.now.length === 0 && (
        <div className="bg-brand-50 border border-brand-100 rounded-4xl p-6 text-center">
          <div className="font-display text-2xl font-extrabold text-brand-700">지금 물 줄 식물이 없어요 🌿</div>
          <p className="text-brand-700/70 mt-1">모든 식물이 촉촉해요. 여유를 즐기세요.</p>
        </div>
      )}

      <div className="space-y-9">
        <Section title="지금 물 주기" hint="지났거나 오늘" plants={b.now} weather={weather} onOpen={onOpen} onWater={onWater} accent="#b1442f" onUndoWater={onUndoWater} canUndoWater={canUndoWater}/>
        <Section title="내일" plants={b.tomorrow} weather={weather} onOpen={onOpen} onWater={onWater} accent="#c47a4e" onUndoWater={onUndoWater} canUndoWater={canUndoWater}/>
        <Section title="이번 주" plants={b.week} weather={weather} onOpen={onOpen} onWater={onWater} accent="#e0b13c" onUndoWater={onUndoWater} canUndoWater={canUndoWater}/>
        <Section title="나중에" plants={b.later} weather={weather} onOpen={onOpen} onWater={onWater} accent="#2f7d43" onUndoWater={onUndoWater} canUndoWater={canUndoWater}/>
      </div>
    </div>
  );
}
