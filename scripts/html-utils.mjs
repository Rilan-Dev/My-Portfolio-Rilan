// JSON-LD is embedded in an HTML raw-text script element.
export function serializeJsonLd(value){return JSON.stringify(value).replace(/</g,"\\u003c")}
