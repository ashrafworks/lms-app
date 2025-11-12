import axiosInstance from "./axiosInstance"

export const getCartApi = async (courseId) => {
    const {data} = await axiosInstance.get('/cart');
    return data;
}

export const courseAddToCartApi = async (courseId) => {
    const {data} = await axiosInstance.post('/cart', {courseId});
    return data;
}

export const deleteCartApi = async (courseId) => {
    const {data} = await axiosInstance.delete(`/cart/${courseId}`);
    return data;
}