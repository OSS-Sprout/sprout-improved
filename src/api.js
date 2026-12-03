const BASE_URL = import.meta.env.VITE_MOCKAPI_URL;

async function request(path, options){
    if(!BASE_URL){
        throw new Error("VITE_MOCKAPI_URL이 설정되지 않았습니다. .env.local을 확인하세요.");
    }

    const response = await fetch(`${BASE_URL}${path}`, options);

    if(!response.ok){
        const error = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return response.json();
}

// 사용자
export function fetchUsers(){
    return request("/users");
}

export function createUser(user){
    return request("/users", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(user),
    });
}

export async function fetchPlants(userId){
    try{
        return await request(`/users/${userId}/plants`);
    } catch(e){
        if(e.status === 404) return [];
        throw e;
    }
}

export function createPlant(userId, plant){
    return request(`/users/${userId}/plants`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(plant),
    });
}

export function updatePlant(plant){
    return request(`/users/${plant.userId}/plants/${plant.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(plant),
    });
}

export function deletePlant(plant) {
    return request(`/users/${plant.userId}/plants/${plant.id}`, {
        method: "DELETE",
    })
}
// 식물 사진: 위키백과 문서의 대표 사진 주소 (키 필요 없음)
// 한국어 → 영어 순서로 찾고, 못 찾으면 "" (오류를 던지지 않음 → 사진이 없어도 등록은 진행)
const WIKI_LANGS = ["ko", "en"];

export async function findPlantPhoto(name){
    const title = name.trim().replace(/\s+/g, "_");
    if(!title) return "";

    for(const lang of WIKI_LANGS){
        try{
            const response = await fetch(
                `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
                { signal: AbortSignal.timeout(5000) }
            );
            if(!response.ok) continue;
            const data = await response.json();
            if(data.type === "disambiguation") continue;
            if(data.thumbnail?.source) return data.thumbnail.source;
        } catch {
            // 네트워크 오류·5초 초과 → 다음 언어로
        }
    }
    return "";
}