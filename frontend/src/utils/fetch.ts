const debugMode = true;

export const apiRequest = async (event: string, type: 'POST' | 'GET', data?: any) => {
    const response = await fetch(`/api/${event}`, {
        method: type,
        headers: {
            'Content-Type': 'application/json'
        },
        body: type === 'GET' ? undefined : JSON.stringify(data)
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
