import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000"
});

export const fetchOrders = async (status) => {
  const params = status ? { status } : {};
  const { data } = await API.get("/orders", { params });
  return data;
};

export const fetchOrder = async (id) => {
  const { data } = await API.get(`/orders/${id}`);
  return data;
};

export const createOrder = async (payload) => {
  const { data } = await API.post("/orders", payload);
  return data;
};

export const updateOrderStatus = async (id, status) => {
  const { data } = await API.patch(`/orders/${id}`, { status });
  return data;
};
export const deleteOrder = async (id) => {
    await API.delete(`/orders/${id}`);
    return true;
  };
  
  export const deleteDelivered = async () => {
    const { data } = await API.delete(`/orders`, { params: { deliveredOnly: true } });
    return data; 
  };
  
  export const trimOrders = async (keep = 4) => {
    const { data } = await API.delete(`/orders`, { params: { keep } });
    return data;
  };