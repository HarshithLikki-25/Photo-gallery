export const initialFavourites = JSON.parse(
  localStorage.getItem("favourites") || "[]"
);

export default function favouritesReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_FAVOURITE": {
      const id = action.payload;
      let nextState;
      if (state.includes(id)) {
        nextState = state.filter((favId) => favId !== id);
      } else {
        nextState = [...state, id];
      }
      localStorage.setItem("favourites", JSON.stringify(nextState));
      return nextState;
    }
    default:
      return state;
  }
}
