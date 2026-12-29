// Browser testing only: the published app is iOS and Android.
export const getSecret = async (key: string) => sessionStorage.getItem(key);
export const setSecret = async (key: string, value: string) => sessionStorage.setItem(key, value);
export const dropSecret = async (key: string) => sessionStorage.removeItem(key);
