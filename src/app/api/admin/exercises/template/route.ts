import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET() {
  const sampleRows = [
    {
      question_type: "single_choice",
      difficulty: "easy",
      prompt: "Kết quả của 3 × 5 là bao nhiêu?",
      option_a: "12",
      option_b: "15",
      option_c: "18",
      option_d: "21",
      template_text: "",
      correct_answer: "b",
      hint: "Nhẩm 3 được lấy 5 lần.",
      explanation: "3 × 5 = 15.",
    },
    {
      question_type: "multiple_choice",
      difficulty: "medium",
      prompt: "Chọn các số chia hết cho 3:",
      option_a: "9",
      option_b: "10",
      option_c: "12",
      option_d: "14",
      template_text: "",
      correct_answer: "a,c",
      hint: "Kiểm tra bảng nhân 3.",
      explanation: "9 = 3×3 và 12 = 3×4 đều chia hết cho 3.",
    },
    {
      question_type: "fill_in_blank",
      difficulty: "easy",
      prompt: "Điền số thích hợp vào chỗ trống",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      template_text: "3 × 6 = {{blank_1}}",
      correct_answer: "18",
      hint: "15 cộng thêm 3.",
      explanation: "3 × 6 = 18.",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "ExercisesTemplate");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="dingdongkids-exercises-template.xlsx"',
    },
  });
}
