const packageFile = Bun.file("dist/package.json")
const packageJson = await packageFile.json()

packageJson.main = "./index.cjs"
packageJson.exports["."] = {
	aot: packageJson.exports["."].aot,
	types: "./index.d.ts",
	import: "./index.js",
	require: "./index.cjs",
}
packageJson.files = [...new Set([...packageJson.files, "index.cjs"])]

await Bun.write(packageFile, `${JSON.stringify(packageJson, null, 2)}\n`)
