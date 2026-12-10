import { useEffect, useState } from "react";
import { Routes, Route, Link, NavLink, useParams, useNavigate, useLocation } from "react-router-dom";
import { todayISO, waterPlant } from "./lib.js";
import { fetchPlants, createPlant, updatePlant, deletePlant } from "./api.js";
import { ROOMS, ROOM_LABEL, LIGHT, DIFFICULTY} from "./data.js";
import Garden from "./views/Garden.jsx";
import Plant from "./views/Plant.jsx";
import Schedule from "./views/Schedule.jsx";
import Landing from "./views/Landing.jsx";
import { fetchWeather } from "./weather.js";
import { findPlantPhoto } from "./api.js";

const USER_KEY = "sprout_user_v1";

const getUndoKey = (userId) => `sprout_undo_watering_${userId}`;

// 사용자에 따른 Undo 기록을 불러오기
function loadUndoRecord(userId) {
  if(!userId) return {};

  try {
    return JSON.parse(localStorage.getItem(getUndoKey(userId)) ?? "{}");
  } catch {
    return {};
  }
}

function isUndoAble(record, today) {
  return record?.wateredDate === today;
}

function loadSavedUser(){
  try{
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch{
    return null;
  }
}

function useScrolled() {
  const [s, setS] = useState(false);
  useEffect(() => {
    const f = () => setS(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return s;
}

function AddPlant({ onClose, onSave, plant = null }) {
  const [f, setF] = useState(() => ({
    name: plant?.name ?? "",
    species: plant?.species ?? "",
    room: plant?.room ?? ROOMS[0],
    waterEvery: plant?.waterEvery ?? 7,
    light: plant?.light ?? "bright",
    difficulty: plant?.difficulty ?? "easy",
  }));
  const [finding, setFinding] = useState(false);
  const [lastWatered, setLastWatered] = useState(todayISO());


  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return;
    const species = f.species.trim() || "Houseplant";
    // 사진: 새 식물이거나, 종 이름이 바뀌었거나, 아직 사진이 없을 때만 위키백과 검색
    // 종 이름을 비우면 "Houseplant"가 되는데, 이걸로 검색하면 모든 식물에 같은 사진이 붙으니 검색하지 않음
    const query = species === "Houseplant" ? "" : species;
    const needPhoto = !plant || species !== plant.species || !plant.imageUrl;
    let imageUrl = plant?.imageUrl ?? "";
    if(needPhoto){
      setFinding(true);
      imageUrl = query ? await findPlantPhoto(query) : "";
      setFinding(false);
    }

    // plant가 있을 때 (수정 시)
    if(plant) {
      const success = await onSave({
        ...plant,
        name: f.name.trim(), species, room: f.room,
        waterEvery: Math.max(1, parseInt(f.waterEvery) || 7), light: f.light, difficulty: f.difficulty,
        imageUrl,
      });

      if (success) onClose();
    } else {
      const success = await onSave({
        name: f.name.trim(), species, room: f.room,
        kw: species.toLowerCase().replace(/\s+/g, "-") + ",plant", seed: Math.floor(Math.random() * 90) + 1,
        waterEvery: Math.max(1, parseInt(f.waterEvery) || 7), light: f.light, difficulty: f.difficulty,
        lastWatered: lastWatered, log: [lastWatered], imageUrl, note: "", tips: [],
      });
      if(success) onClose();
    }
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-ink/40 backdrop-blur-sm" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="w-full max-w-md bg-card rounded-4xl p-7 shadow-lift animate-fadeUp">
        <h2 className="font-display text-2xl font-extrabold">{plant ? "식물 정보 수정" : "새 식물 등록"}</h2>
        <p className="text-sm text-mute mt-1 mb-5">{plant ? "바꿀 내용을 고친 뒤 저장하세요." : "새 식물을 정원에 들여보세요."}</p>
        <div className="space-y-3">
          <input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="별명 (예: 몬티)" className="w-full rounded-2xl border border-line px-4 py-3 text-sm bg-paper focus:outline-none focus:border-brand-400" />
          <input value={f.species} onChange={(e) => setF({ ...f, species: e.target.value })} placeholder="종 이름 (예: 몬스테라)" className="w-full rounded-2xl border border-line px-4 py-3 text-sm bg-paper focus:outline-none focus:border-brand-400" />
          {!plant && (<label className="block text-sm text-mute"> 마지막으로 물을 준 날을 선택하세요 <input type="date" value={lastWatered} max={todayISO()} required onChange={(e) => setLastWatered(e.target.value)} className="mt-2 w-full rounded-2xl border border-line px-4 py-3 text-sm bg-paper focus:outline-none focus:border-brand-400"></input></label>)}
          <div className="flex gap-3">
            <select value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} className="flex-1 rounded-2xl border border-line px-3 py-3 text-sm bg-paper">{ROOMS.map((r) => <option key={r} value={r}>{ROOM_LABEL[r]}</option>)}</select>
            <label className="flex items-center gap-2 text-sm text-mute rounded-2xl border border-line px-3 bg-paper">물 주기<input type="number" min="1" value={f.waterEvery} onChange={(e) => setF({ ...f, waterEvery: e.target.value })} className="w-12 bg-transparent py-3 text-ink font-semibold" />일마다</label>
          </div>
          <div className="flex gap-3">
            <select value={f.light} onChange={(e) => setF({ ...f, light: e.target.value })} className="flex-1 rounded-2xl border border-line px-3 py-3 text-sm bg-paper">{Object.entries(LIGHT).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}</select>
            <select value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: e.target.value })} className="flex-1 rounded-2xl border border-line px-3 py-3 text-sm bg-paper">{Object.entries(DIFFICULTY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-mute hover:text-ink">취소</button>
          <button disabled={finding} className="flex-1 rounded-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 text-sm font-semibold transition-colors disabled:opacity-60">{finding ? "사진 찾는 중…" : plant ? "저장하기" : "추가"}</button>
        </div>
      </form>
    </div>
  );
}

// 404 화면
function NotFound({ message = "페이지를 찾을 수 없습니다."}){
  return(
    <div className="text-center py-20">
      <p className="font-semibold">{message}</p>
      <Link to="/" className="inline-block mt-4 rounded-full bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-semibold">정원으로 가기</Link>
    </div>
  );
}

// 식물 상세 
function PlantDetail({ plants, ...props }){
  const {id} = useParams();
  const plant = plants.find((p) => String(p.id) === id);
  if(!plant)
      return <NotFound message="식물을 찾을 수 없습니다."/>;
  return <Plant plant={plant} {...props} />
}

export default function App() {
  const [plants, setPlants] = useState([]);
  const [editingPlant, setEditingPlant] = useState(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [adding, setAdding] = useState(false);
  const scrolled = useScrolled();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(loadSavedUser); // {id, name} 또는 null 저장

  const [undoRecord, setUndoRecord] = useState({});
  const [today, setToday] = useState(todayISO);

  // 서버 통신 상태
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [weather, setWeather] = useState(null);
  useEffect(() => {fetchWeather().then(setWeather);}, []);

  // 로딩 상태 점 개수
  const [loadingDots, setLoadingDots] = useState(0);
  useEffect(() => {
    if (!isSaving) {
      setLoadingDots(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingDots((prev) => (prev + 1) % 4);
    }, 200);
    return () => clearInterval(interval);
  }, [isSaving]);


  // 1. 목록 불러오기 GET
  const load = async() => {
    if(!currentUser) return;
    setStatus("loading");
    try{
      const data = await fetchPlants(currentUser.id);
      setPlants(data);
      setStatus("ready");
    } catch(e){
      setError(e.message);
      setStatus("error");
    }
  };
  useEffect(() => {load();}, [currentUser]);

  // 2. 수정 저장 (PUT)
  const update = async(plant) => {
    setIsSaving(true);
    try{
      const saved = await updatePlant(plant);
      setPlants((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      return true;
    } catch(e){
      setSaveError(`저장에 실패했습니다: ${e.message}`);
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  // 3. 물 주기: 물 준 상태로 바꾼 후에 2로 저장
  // 물 주면 Undo를 할 수 있도록 이전 상태 저장
  const water = async (plant) => {
    const prev = {
      lastWatered: plant.lastWatered,
      log: [...(plant.log ?? [])]
    };
    const wateredPlant = waterPlant(plant);
    const success = await update(wateredPlant);

    if(success) {
      const records = loadUndoRecord(currentUser?.id);
      records[plant.id] = {...prev, wateredDate: wateredPlant.lastWatered}
      saveUndoRecord(records);
    };
    return success;
  };

  // 물 주기 취소
  const undoWater = async (plant) => {
    if(!currentUser?.id) return false;

    const records = loadUndoRecord(currentUser.id);
    const record = records[plant.id];

    if(!isUndoAble(record, today)) return false;
    const restoredPlant = {
      ...plant, 
      lastWatered: record.lastWatered, 
      log: [...(record.log ?? [])]};

      const success = await update(restoredPlant);

      if(success) {
        delete records[plant.id];
        saveUndoRecord(records);
      }
      return success;
  }
  
  const canUndoWater = (plant) => {
    return isUndoAble(undoRecord[plant.id], today);
  }

  // 4. 식물 추가 (POST)
  const add = async(plant) => {
    setIsSaving(true);
    try{
      const created = await createPlant(currentUser.id, plant);
      setPlants((prev) => [created, ...prev]);
      return true;
    } catch(e){
      setSaveError(`식물 추가에 실패했습니다: ${e.message}`);
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  // 5. 식물 삭제
  const remove = async(plant) => {
    if(!window.confirm(`정말 ${plant.name}을(를) 삭제하시겠습니까?`)) return

    setIsSaving(true);
    try {
      await deletePlant(plant);
      setPlants((prev) => prev.filter((p) => p.id !== plant.id));

      const records = loadUndoRecord(currentUser?.id);
      delete records[plant.id];
      saveUndoRecord(records);

      navigate("/", { replace: true });
    } catch(e) {
      setSaveError(`삭제에 실패했습니다: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  }

  // 사용자 입장 / 바꾸기
  const enter = (user) => {
    try { localStorage.setItem(USER_KEY, JSON.stringify(user)); } catch {}
    setCurrentUser(user);
  };
  const leave = () => {
    try { localStorage.removeItem(USER_KEY); } catch {}
    setCurrentUser(null);
    setPlants([]);          // 이전 사람 식물이 잠깐 보이지 않게
    navigate("/", { replace: true });
    setAdding(false);
    setSaveError("");
    setUndoRecord({});
  };

  // 사용자마다 Undo기록을 관리함
  useEffect(() => {
    setUndoRecord(loadUndoRecord(currentUser?.id));
  },[currentUser?.id]);

  // 1분 마다 날짜를 확인하고 달라지면 리렌더링
  useEffect(() => {
    const interval = setInterval(() => {
      setToday(todayISO());
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const saveUndoRecord = (records) => {
    setUndoRecord(records);

    try {
      if(currentUser?.id) {
        localStorage.setItem(getUndoKey(currentUser.id), JSON.stringify(records));
      }
    } catch {}
  }

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  
  useEffect(() => {
  setIsMenuOpen(false);
}, [pathname]);

  const open = (plant) => navigate(`/plants/${plant.id}`);

  return (
    <div className="min-h-screen flex flex-col">
      <header className={`sticky top-0 z-30 transition-colors ${scrolled ? "bg-paper/90 backdrop-blur border-b border-line" : "bg-paper"}`}>
        <div className="mx-auto max-w-6xl px-5 sm:px-8 h-[68px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-brand-600 grid place-items-center text-paper text-lg">🌿</span>
            <span className="font-display text-2xl font-extrabold tracking-tight">Sprout</span>
          </Link>

          {currentUser &&(
            <>
              <nav className="hidden md:flex items-center gap-1 sm:gap-2">
                <span className="text-sm text-mute mr-1">{currentUser.name} 님</span>
                {[["/", "정원"], ["/schedule", "일정"]].map(([to, l]) => (
                  <NavLink key={to} to={to} end className={({isActive}) => `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${isActive ? "text-brand-600" : "text-mute hover:text-ink"}`}>{l}</NavLink>
                ))}
                <button onClick={() => setAdding(true)} className="ml-1 bg-ink text-paper rounded-full px-4 py-2 text-sm font-semibold hover:bg-brand-700 transition-colors">+ 식물 추가</button>
                <button onClick={leave} className="rounded-full px-3 py-2 text-sm text-mute hover:text-ink transition-colors">사용자 바꾸기</button>
              </nav>

              <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={isMenuOpen} className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-line text-ink hover:bg-card transition-colors">
                {isMenuOpen ? ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"> <path d="M18 6 6 18"/> <path d="m6 6 12 12"/></svg>)
                : (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">  <path d="M4 6h16" /> <path d="M4 12h16" /> <path d="M4 18h16" /></svg>)}
              </button>


              {isMenuOpen && <nav className="md:hidden absolute top-full left-0 right-0 bg-paper border-b border-line shadow-lift px-5 py-4 flex flex-col gap-2">
                <p className="text-sm text-mute px-3 py-2">{currentUser.name} 님</p>
                <NavLink to="/" end className={({isActive}) => `rounded-xl px-4 py-3 font-medium
                  ${isActive ? "bg-brand-600/10 text-brand-600" : "text-ink hover:bg-card" }`}> 정원
                </NavLink>

                <NavLink to="/schedule" className={({ isActive }) => `rounded-xl px-4 py-3 font-medium 
                  ${isActive ? "bg-brand-600/10 text-brand-600" : "text-ink hover:bg-card"}`}> 일정
                </NavLink>

                <button onClick={() => {setAdding(true); setIsMenuOpen(false);}} className="rounded-xl px-4 py-3 text-left font-semibold bg-ink text-paper"> + 식물 추가</button>
                <button onClick={() => {setIsMenuOpen(false); leave()}} className="rounded-xl px-4 py-3 text-left text-mute hover:bg-card"> 사용자 바꾸기 </button>
              </nav>}
            </>
          )}
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-5 sm:px-8 py-10">
        {!currentUser ? (
          <Landing onEnter={enter}/>
        ) : (
          <>
            {saveError && (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-rose/10 text-rose px-4 py-3 text-sm">
                <span>{saveError}</span>
                <button onClick={() => setSaveError("")} className="font-semibold">닫기</button>
              </div>
            )}
            {status === "loading" && <p className="text-center text-mute py-20">식물을 불러오는 중...</p>}

            {status === "error" && (
              <div className="text-center py-20">
                <p className="text-rose font-semibold">식물 목록을 불러오지 못했습니다.</p>
                <p className="text-sm text-mute mt-1">{error}</p>
                <div className="mt-4 flex justify-center gap-2">
                  <button onClick={load} className="rounded-full bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-semibold">다시 시도</button>
                  <button onClick={leave} className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-mute hover:text-ink">사용자 바꾸기</button>
                </div>
              </div>
            )}

            {status === "ready" && (
              <>
                <Routes>
                  <Route path="/" element={<Garden plants={plants} weather = {weather} onOpen={open} onWater={water} onAdd={() => setAdding(true)} onUndoWater={undoWater} canUndoWater={canUndoWater} />} />
                  <Route path="/schedule" element={<Schedule plants={plants} weather = {weather} onOpen={open} onWater={water} onUndoWater={undoWater} canUndoWater={canUndoWater} />} />
                  <Route path="/plants/:id" element={<PlantDetail plants={plants} weather={weather} onUpdate={update} onWater={water} onBack={() => navigate("/")} onEdit={setEditingPlant} onDelete={remove} onUndoWater={undoWater} canUndoWater={canUndoWater}/>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-line mt-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-7 text-sm text-mute flex flex-wrap justify-between gap-2">
          <span className="font-display">Sprout — 우리 집 식물 물 주기 도우미.</span>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="hover:text-ink">Weather data by Open-Meteo.com</a>
          <a href="https://www.wikipedia.org/" target="_blank" rel="noreferrer" className="hover:text-ink">식물 사진: Wikipedia</a>
        </div>
      </footer>

      {isSaving && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 flex flex-col items-center shadow-xl">
            <div className="text-6xl animate-pulse"> 🌿 </div>
            <p className="mt-5 font-semibold text-gray-800 text-lg"> 처리 중 입니다{".".repeat(loadingDots)} </p>
          </div>
        </div>
      )}

      {currentUser && adding && (<AddPlant onClose={() => setAdding(false)} onSave={add} />)}
      {currentUser && editingPlant && (<AddPlant key={editingPlant.id} plant={editingPlant} onClose={() => setEditingPlant(null)} onSave={update} /> )}
    </div>
  );
}
