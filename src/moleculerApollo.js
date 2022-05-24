"use strict";

const { runHttpQuery, convertNodeHttpToRequest } = require("apollo-server-core");
const url = require("url");

module.exports = function graphqlMoleculer(options) {
	if (!options) {
		throw new Error("Apollo Server requires options.");
	}

	if (arguments.length > 1) {
		throw new Error(`Apollo Server expects exactly one argument, got ${arguments.length}`);
	}

	return async function graphqlHandler(req, res) {
		let query;
		try {
			if (req.method === "POST") {
				query = req.filePayload || req.body;
			} else {
				query = url.parse(req.url, true).query;
			}
		} catch (error) {
			// Do nothing; `query` stays `undefined`
		}

		try {
			const { graphqlResponse, responseInit } = await runHttpQuery([req, res], {
				method: req.method,
				options,
				query,
				request: convertNodeHttpToRequest(req),
			});

			return { statusCode: 200, response: graphqlResponse, headers: responseInit.headers };
		} catch (error) {
			let headers;
			if ("HttpQueryError" === error.name && error.headers) {
				headers = error.headers;
			}

			res.$ctx.logger.error(error.message);
			const statusCode = error.statusCode || error.code || 500;
			return { statusCode, headers, response: error.message };
		}
	};
};
