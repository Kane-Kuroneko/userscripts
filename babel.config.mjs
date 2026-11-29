export default {
   overrides: [{
      test: /(?:^|[\\/])projects[\\/]twitter-ninja[\\/]/,
      ...(process.env.NODE_ENV === 'production' && { shouldPrintComment: text => /@license|@preserve|[#@]__PURE__|webpack/i.test(text) }),
      presets: [['@babel/preset-env', { targets: { chrome: '120', firefox: '121', safari: '17' } }]],
   }],
	"presets": [
		"@babel/preset-env",
		"@babel/preset-react",
		"@babel/preset-typescript",
	],
	"plugins": [
		"@babel/plugin-proposal-do-expressions",
		"@babel/plugin-proposal-class-static-block",
		"@babel/plugin-proposal-export-default-from",
		"@babel/plugin-proposal-function-bind",
		"@babel/plugin-proposal-function-sent",
		"@babel/plugin-proposal-partial-application",
		["@babel/plugin-proposal-pipeline-operator" , {
			"proposal" : "hack",
			"topicToken": "^^"
		}],
		"@babel/plugin-proposal-throw-expressions",
		"@babel/plugin-proposal-private-property-in-object",
		"@babel/plugin-syntax-bigint",
		["@babel/plugin-proposal-decorators" , {
			"legacy": true,
		}],
	
	],
};
