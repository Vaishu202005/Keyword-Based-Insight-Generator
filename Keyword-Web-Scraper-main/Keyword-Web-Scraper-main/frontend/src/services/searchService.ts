import api from "./api";

export const searchKeyword =
  async (
    keyword: string
  ) => {

    const response =
      await api.post(
        "search/",
        {
          keyword,
        }
      );

    return response.data;
  };