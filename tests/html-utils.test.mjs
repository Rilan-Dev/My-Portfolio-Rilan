import {test} from "node:test";
import assert from "node:assert/strict";
import {serializeJsonLd} from "../scripts/html-utils.mjs";
test("embedded JSON-LD cannot terminate its HTML script element",()=>{
 const schema={headline:"</script><script>alert(1)</script>",description:"$& < test"};
 const s=serializeJsonLd(schema);assert.ok(!s.includes("<"));assert.ok(s.includes("\\u003c"));
 assert.deepEqual(JSON.parse(s),schema);
});
