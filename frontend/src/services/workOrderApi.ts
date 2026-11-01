import axios from "axios";

const workOrderApi = axios.create({
    baseURL: "https://localhost:44343/api",
});

export default workOrderApi;