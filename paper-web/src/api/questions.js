import request from "../utils/request";

// 分页 + 筛选
export function pageQuestion(data) {
  return request({
    url: "/api/question/page",
    method: "post",
    data,
  });
}

// 新增
export function addQuestion(data) {
  return request({
    url: "/api/question/add",
    method: "post",
    data,
  });
}

// 修改
export function updateQuestion(data) {
  return request({
    url: "/api/question/update",
    method: "put",
    data,
  });
}

// 删除
export function deleteQuestion(id) {
  return request({
    url: `/api/question/delete/${id}`,
    method: "delete",
  });
}