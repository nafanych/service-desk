import { useRouter } from "vue-router";

const route = useRouter();

export const openPath = (path: string) => {
    window.location.href = path;
};