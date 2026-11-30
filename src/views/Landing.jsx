import { useState } from "react";
import { fetchUsers, createUser } from "../api.js";

// PIN을 그대로 저장하지 않고 해시값으로 바꾼다
async function hashPin(name, pin) {
  const data = new TextEncoder().encode(`${name}:${pin}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function Landing({ onEnter }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || pin.length !== 4) return setError("이름과 PIN 4자리를 입력하세요.");

    try {
      const pinHash = await hashPin(name.trim(), pin);
      const users = await fetchUsers();
      const found = users.find((u) => u.name === name.trim());

      if (!found) {
        // 처음 온 이름 → 새 사용자 만들기
        const created = await createUser({ name: name.trim(), pinHash });
        onEnter({ id: created.id, name: created.name });
      } else if (found.pinHash === pinHash) {
        // 있는 이름 + PIN 맞음 → 입장
        onEnter({ id: found.id, name: found.name });
      } else {
        setError("PIN이 맞지 않아요.");
      }
    } catch (err) {
      setError(`서버 연결 실패: ${err.message}`);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md mx-auto bg-card rounded-4xl p-7 shadow-lift">
      <h2 className="font-display text-2xl font-extrabold">Welcome to Sprout</h2>
      <p className="text-sm text-mute mt-1 mb-5">이름과 PIN으로 입장하세요. 처음이면 새로 만들어져요.</p>
      <div className="space-y-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="이름" className="w-full rounded-2xl border border-line px-4 py-3 text-sm bg-paper focus:outline-none focus:border-brand-400" />
        <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN 숫자 4자리" className="w-full rounded-2xl border border-line px-4 py-3 text-sm bg-paper focus:outline-none focus:border-brand-400" />
      </div>
      {error && <p className="text-sm text-rose mt-3">{error}</p>}
      <button className="w-full mt-6 rounded-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 text-sm font-semibold transition-colors">입장하기</button>
      <p className="text-xs text-mute mt-4 text-center">보안 로그인이 아니에요. 실제 비밀번호는 쓰지 마세요.</p>
    </form>
  );
}