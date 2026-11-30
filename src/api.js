const BASE_URL = import.meta.env.VITE_MOCKAPI_URL;

async function request(path, options){
    if(!BASE_URL){
        throw new Error("VITE_MOCKAPI_URL이 설정되지 않았습니다. .env.local을 확인하세요.");
    }

    const response = await fetch(`${BASE_URL}${path}`, options);

    if(!response.ok){
        throw new Error(`HTTP ${response.status}`);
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

export function fetchPlants(userId){
    return request(`/users/${userId}/plants`);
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