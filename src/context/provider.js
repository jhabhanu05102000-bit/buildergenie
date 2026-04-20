"use client";
import { useReducer } from "react";

//Context + Reducer
import * as reducers from "./reducer";
import { BuilderGenieContext } from "./context";
import { INITIAL_STATE } from "./initialState";

const reducer = (state, action) => {
	switch (action.type) {
		case "SET_JWT_TOKEN":
			return reducers.setJwtTokenReducer(state, action);

		case "SET_PROJECT_DETAILS":
			return reducers.setProjectDetailsReducer(state, action);

		default:
			return state;
	}
};

export const BuilderGenieProvider = ({ children }) => {
	const [BuilderGenieData, dispatch] = useReducer(reducer, INITIAL_STATE);

	const dispatchHandler = (type) => (data) => {
		dispatch({ type, data });
	};

	const value = {
		data: JSON.parse(JSON.stringify(BuilderGenieData.data)),
		setJwtTokenHandler: dispatchHandler("SET_JWT_TOKEN"),
		setProjectDetailsHandler: dispatchHandler("SET_PROJECT_DETAILS"),
	};

	return (
		<BuilderGenieContext.Provider value={value}>
			{children}
		</BuilderGenieContext.Provider>
	);
};
