import { expect, it } from "vitest";
import { joinText, mergeSegments, problemFromCode } from "@/lib/speech";

it("nối các đoạn nhận dạng", () => {
  expect(mergeSegments(["ăn phở 45k", " gửi xe 5k ", ""], false)).toBe("ăn phở 45k gửi xe 5k");
});
it("Android trả đoạn cộng dồn thì không lặp chữ", () => {
  expect(mergeSegments(["ăn", "ăn phở", "Ăn phở 45k", "gửi xe"], true)).toBe("Ăn phở 45k gửi xe");
});
it("máy khác nói lặp thật thì giữ cả hai", () => {
  expect(mergeSegments(["cà phê 20k", "cà phê 20k"], false)).toBe("cà phê 20k cà phê 20k");
});
it("nối thêm vào câu có sẵn", () => {
  expect(joinText("ăn phở 45k ", " gửi xe 5k")).toBe("ăn phở 45k gửi xe 5k");
  expect(joinText("", "gửi xe")).toBe("gửi xe");
});
it("phân loại lỗi micro", () => {
  expect(problemFromCode("aborted")).toBeNull();
  expect(problemFromCode("not-allowed")).toBe("denied");
  expect(problemFromCode("service-not-allowed")).toBe("blocked");
  expect(problemFromCode("???")).toBe("unknown");
});
