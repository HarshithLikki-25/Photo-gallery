import { useState, useCallback, useMemo, useReducer } from "react";
import useFetchPhotos from "../hooks/useFetchPhotos";
import favouritesReducer, {
  initialFavourites,
} from "../reducers/favouritesReducer";

export default function Gallery() {
  const { photos, loading, error } = useFetchPhotos();
  const [search, setSearch] = useState("");
  const [favourites, dispatch] = useReducer(
    favouritesReducer,
    initialFavourites
  );

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const filteredPhotos = useMemo(() => {
    if (!search.trim()) return photos;
    return photos.filter((photo) =>
      photo.author.toLowerCase().includes(search.toLowerCase())
    );
  }, [photos, search]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="mt-4 text-xl text-gray-600">Loading photos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl text-red-600">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Photo Gallery</h1>

      {/* Search Input */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Search by author name..."
          value={search}
          onChange={handleSearchChange}
          className="w-full max-w-md mx-auto block px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredPhotos.map((photo) => {
          const isFavourite = favourites.includes(photo.id);
          return (
            <div
              key={photo.id}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              <img
                src={photo.download_url}
                alt={`Photo by ${photo.author}`}
                className="w-full h-48 object-cover"
                loading="lazy"
              />
              <div className="p-3 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-800">
                  {photo.author}
                </p>
                <button
                  onClick={() =>
                    dispatch({ type: "TOGGLE_FAVOURITE", payload: photo.id })
                  }
                  className="text-2xl cursor-pointer"
                  aria-label={
                    isFavourite
                      ? `Remove ${photo.author} from favourites`
                      : `Add ${photo.author} to favourites`
                  }
                >
                  {isFavourite ? (
                    <span className="text-red-500">&#9829;</span>
                  ) : (
                    <span className="text-gray-400">&#9825;</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
