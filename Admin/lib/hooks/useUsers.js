"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchUsersByRole } from "@/lib/api/users";

const EMPTY = [];

const initialState = {
  attempt: 0,
  settledKey: null,
  users: EMPTY,
  error: null,
};

function usersReducer(state, action) {
  switch (action.type) {
    case "FETCH_SUCCESS":
      return {
        ...state,
        settledKey: action.key,
        users: action.users,
        error: null,
      };
    case "FETCH_ERROR":
      return {
        ...state,
        settledKey: action.key,
        users: EMPTY,
        error: action.error,
      };
    case "RELOAD":
      return {
        ...state,
        attempt: state.attempt + 1,
      };
    default:
      return state;
  }
}

export function useUsers(role) {
  const [state, dispatch] = useReducer(usersReducer, initialState);

  const reload = useCallback(() => dispatch({ type: "RELOAD" }), []);
  const key = `${role}#${state.attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    fetchUsersByRole(role, { signal: controller.signal })
      .then((users) => dispatch({ type: "FETCH_SUCCESS", key, users }))
      .catch((caught) => {
        if (caught.name === "AbortError") return;
        dispatch({
          type: "FETCH_ERROR",
          key,
          error: caught.message ?? "Something went wrong while loading users.",
        });
      });

    return () => controller.abort();
  }, [role, key]);

  // Loading is derived from whether the settled result matches the current request.
  const isSettled = state.settledKey === key;

  return {
    users: isSettled ? state.users : EMPTY,
    error: isSettled ? state.error : null,
    isLoading: !isSettled,
    reload,
  };
}
