import http from "http";
import fs from "node:fs/promises";
import { createReadStream, readFile } from "node:fs";
import mime from "mime-types";

const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    boilerPlate(req, res);
  } else {
    try {
      const [url, params] = req.url.split("?");
      const paramObj = {};
      params.split("&").forEach((item) => {
        const [key, value] = item.split("=");
        paramObj[key] = value;
      });
      console.log(paramObj);
      const fileHandle = await fs.open(`./storage${url}`);

      const stats = await fileHandle.stat();
      if (stats.isDirectory()) {
        await fileHandle.close(); // close here
        boilerPlate(req, res);
      } else {
        const filePath = url.split("/");
        res.setHeader("Content-Type", `${mime.contentType(filePath.at(-1))}`);
        res.setHeader("Content-Length", `${stats.size}`);
        if (paramObj.action === "download") {
          res.setHeader("Content-Disposition", "attachment");
        }
        const readStream = fileHandle.createReadStream();
        readStream.pipe(res);

        readStream.on("close", async () => {
          await fileHandle.close(); // close after stream ends
        });
        readStream.on("error", async () => {
          await fileHandle.close();
        });
      }
    } catch (error) {
      // console.log(error.message);
      res.end("Not Found!");
    }
  }
});

async function boilerPlate(req, res) {
  const [url, params] = req.url.split("?");
  const fileList = await fs.readdir(`./storage${req.url === "/" ? "" : url}`);
  console.log("current url: ", url);
  let dynamicUrl = "";
  fileList.forEach((item) => {
    dynamicUrl += `${item} <a href="${url === "/" ? `/${item}` : `${url}/${item}`}?action=open"> Open </a>
                  <a href="${url === "/" ? `/${item}` : `${url}/${item}`}?action=download"> Download </a>
    </br>`;
  });
  const htmlBoilerplate = await fs.readFile("./boilerplate.html", "utf-8"); // string

  res.end(htmlBoilerplate.replace("${dynamicUrl}", dynamicUrl));
}

server.listen(4000, "0.0.0.0", () => {
  console.log("server started on port: 4000");
});

// const itemList = await fs.readdir(`./storage${req.url}`);
//         console.log(itemList);
//         let dynamicHTML = "";
//         itemList.forEach((item) => {
//           dynamicHTML += `<a href=".${req.url}/${item}">${item}</a><br>`;
//         });
//         const htmlBoilerplate = await fs.readFile(
//           "./boilerplate.html",
//           "utf-8",
//         );
//         res.end(htmlBoilerplate.replace("${dynamicUrl}", dynamicHTML));

// const fileList = await fs.readdir("./storage");
//     let dynamicUrl = "";
//     fileList.forEach((item) => {
//       dynamicUrl += `<a href="./${item}">${item}</a></br>`;
//     });
//     const htmlBoilerplate = await fs.readFile("./boilerplate.html", "utf-8"); // string

//     res.end(htmlBoilerplate.replace("${dynamicUrl}", dynamicUrl));
