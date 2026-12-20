const debugMode = true;

export const apiRequest = async (event: string, type: 'POST' | 'GET', data?: any, signal?: AbortSignal) => {
    const isForm = data instanceof FormData;

    const response = await fetch(`/api/${event}`, {
        method: type,
        signal: signal ?? null,
        headers: isForm ? {} : {
            'Content-Type': 'application/json'
        },
        body: type === 'GET' || isForm ? data : JSON.stringify(data)
    });

    if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('сервер не вернул данные');
    }

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error ?? 'не удалось выполнить запрос');
    }

    if (debugMode) {
        console.log(`--- apiRequest, ${event}, ${type}. result - ${result} ---`);
    }

    return result;
};
