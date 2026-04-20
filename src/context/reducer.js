const deepCopy = (state) => JSON.parse(JSON.stringify(state));

export const setJwtTokenReducer = (state, action) => {
	let stateCopy = deepCopy(state);
	stateCopy.data.jwtToken = action.data.jwtToken;
	return stateCopy;
};

export const setProjectDetailsReducer = (state, action) => {
	let stateCopy = deepCopy(state);
	stateCopy.data.projectDetails = {
		...stateCopy.data.projectDetails,
		...action.data,
	};
	return stateCopy;
};
