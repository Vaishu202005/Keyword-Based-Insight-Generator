import api from "./api";

export const registerUser = async (
  username: string,
  email: string,
  password: string
) => {

  const response = await api.post(
    "register/",
    {
      username,
      email,
      password,
    }
  );

  return response.data;
};

export const loginUser = async (
  username: string,
  password: string
) => {
  const response = await api.post(
    "login/",
    {
      username,
      password,
    }
  );

  localStorage.setItem(
    "access",
    response.data.access
  );

  localStorage.setItem(
    "refresh",
    response.data.refresh
  );

  localStorage.setItem(
    "username",
    username
  );

  return response.data;
};