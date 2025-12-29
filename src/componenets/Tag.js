import React, { useState, useEffect } from "react";
import axios from "axios";
import Spinner from "./Spinner";

const API_KEY = process.env.REACT_APP_GIPHY_API_KEY;

const Tag = () => {
  const [tag, setTag] = useState('random'); // Set a default tag to avoid an empty search
  const [gif, setGif] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // New state to handle errors

  // Refactor the API call into a custom hook or separate function for reusability
  async function fetchData() {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors

      if (!API_KEY) {
        throw new Error("GIPHY API Key is missing. Please check your .env file.");
      }

      const url = `https://api.giphy.com/v1/gifs/random?api_key=${API_KEY}&tag=${tag}`;
      const { data } = await axios.get(url);

      // Check if the response contains valid data
      if (data && data.data && data.data.images && data.data.images.downsized_large) {
        const imageSource = data.data.images.downsized_large.url;
        setGif(imageSource);
      } else {
        // Handle cases where no GIF is found for the given tag
        throw new Error(`No GIF found for the tag: "${tag}".`);
      }
    } catch (err) {
      console.error("API Request Failed:", err);
      // Set the error state to display a user-friendly message
      if (err.response && err.response.status === 429) {
        setError("Too many requests! Please try again in a minute.");
      } else {
        setError(err.message || "An unexpected error occurred while fetching the GIF.");
      }
      setGif(''); // Clear the GIF on error
    } finally {
      setLoading(false);
    }
  }

  // Fetch a GIF when the component mounts and whenever the tag state changes
  useEffect(() => {
    fetchData();
  }, [tag]);

  // Function to handle the button click
  function clickHandler() {
    // This will trigger the useEffect, which calls fetchData
  }

  // Function to handle input changes
  function changeHandler(event) {
    setTag(event.target.value);
  }

  return (
    <div className="w-1/2 bg-blue-500 rounded-lg border border-black flex flex-col items-center gap-y-5 mt-[15px]">
      <h1 className="text-2xl underline uppercase font-bold">Random GIF</h1>
      {loading ? (
        <Spinner />
      ) : (
        <>
          {error ? (
            <p className="text-red-700 font-bold p-4">{error}</p>
          ) : (
            <img src={gif} width="450" alt="Random GIF" />
          )}
        </>
      )}
      <input
        className="w-10/12 bg-white text-lg py-2 rounded-lg mb-[3px] text-center"
        onChange={changeHandler}
        value={tag}
        placeholder="Enter a tag..."
      />
      <button
        onClick={clickHandler}
        className="w-10/12 bg-white text-lg py-2 rounded-lg mb-[20px]"
      >
        Generate
      </button>
    </div>
  );
};

export default Tag;