import api from "./api";

export const updateSettings =
  async (
    data: any
  ) => {

    const response =
      await api.put(
        "settings/",
        data
      );

    return response.data;
};