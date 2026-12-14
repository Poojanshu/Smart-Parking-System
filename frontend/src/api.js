import axios from "axios";

const API = axios.create({
    baseURL: "https://smart-parking-system-msba.onrender.com/api"
});

export default API;