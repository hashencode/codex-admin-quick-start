# API Contract: 基础数据管理模块

api访问地址：192.168.1.27:8080

## Contract Principles

| 规则 | 说明 |
|---|---|
| Versioning | All public endpoints are versioned under `/api/v1`. |
| Authentication | State-changing requests must carry request context headers and are audited. |
| Shared Contracts | Web and DingTalk clients consume the same backend contracts. |
| Runtime Model | The contracts are served by a single-runtime backend organized as `kaiyuan-boot`, `kaiyuan-base`, and `kaiyuan-task` Maven modules. |
| 文档要求 | 每个公开接口都必须记录请求内容、请求数据格式、请求字段名称、字段属性、中文字段说明、响应结构、响应数据格式、响应字段说明和 JSON 示例。 |
| Response Envelope | Successful responses use `{ "code": 200, "data": ..., "message": "OK", "timestamp": "..." }`. |
| Error Envelope | Error responses use the same envelope with a non-200 `code`, `null` data, and a readable `message`. |

## Request Context Headers

| 请求头 | 类型 | 是否必填 | 说明 |
|---|---|---:|---|
| `X-Actor-Id` | string | yes | Logical actor identifier. |
| `X-Actor-Role` | string | yes | `SYSTEM`, `ADMIN`, `LEADER`, `TEACHER`, or `STUDENT`. |
| `X-Campus-Id` | string | yes | Current campus scope or `global`. |
| `X-Terminal` | string | yes | `web` or `dingtalk`. |
| `X-Request-Id` | string | no | Optional caller-provided trace identifier. |

## Standard Response Envelope

| 字段 | 类型 | 是否必填 | 说明 |
|---|---|---:|---|
| `code` | number | yes | Business result code, `200` for success. |
| `data` | object / array / string / null | yes | Endpoint-specific response body. |
| `message` | string | yes | Human-readable status message. |
| `timestamp` | string | yes | Response time in ISO-8601 format. |

## Endpoint Details

All endpoint sections follow the same canonical order:
1. Request data format
2. Request field names
3. Request field attributes
4. 请求中文说明
5. Response structure
6. Response data format
7. 响应字段说明
8. JSON response example

### `GET /api/v1/campuses`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的校区列表 |
| Response structure | `List<CampusVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 校区ID; `code` 校区编码; `name` 校区名称; `status` 校区状态; `leaderName` 校区负责人姓名; `phone` 联系电话 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "code": "MAIN",
      "name": "主校区",
      "status": "ACTIVE",
      "leaderName": "张老师",
      "phone": "010-88888888"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/campuses`

| Item | Details |
|---|---|
| Request data format | `CampusCreateDTO` JSON body |
| Request field names | `code`, `name`, `status`, `leaderName`, `phone` |
| Request field attributes | `code` string required; `name` string required; `status` string enum required; `leaderName` string optional; `phone` string optional |
| 请求中文说明 | 创建校区 |
| Response structure | `CampusVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 校区ID; `code` 校区编码; `name` 校区名称; `status` 校区状态; `leaderName` 校区负责人姓名; `phone` 联系电话 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "code": "MAIN",
    "name": "主校区",
    "status": "ACTIVE",
    "leaderName": "张老师",
    "phone": "010-88888888"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/campuses/{id}`

| Item | Details |
|---|---|
| Request data format | `CampusUpdateDTO` JSON body |
| Request field names | `code`, `name`, `status`, `leaderName`, `phone` |
| Request field attributes | `code` string required; `name` string required; `status` string enum required; `leaderName` string optional; `phone` string optional |
| 请求中文说明 | 更新校区 |
| Response structure | `CampusVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 校区ID; `code` 校区编码; `name` 校区名称; `status` 校区状态; `leaderName` 校区负责人姓名; `phone` 联系电话 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "code": "MAIN",
    "name": "主校区",
    "status": "ACTIVE",
    "leaderName": "张老师",
    "phone": "010-88888888"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/campuses/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改校区状态 |
| Response structure | `CampusVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 校区ID; `code` 校区编码; `name` 校区名称; `status` 校区状态; `leaderName` 校区负责人姓名; `phone` 联系电话 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "code": "MAIN",
    "name": "主校区",
    "status": "INACTIVE",
    "leaderName": "张老师",
    "phone": "010-88888888"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/grades`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的年级列表 |
| Response structure | `List<GradeVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 年级ID; `campusId` 所属校区ID; `academicYear` 入学年份或学年; `name` 年级名称; `status` 年级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 11,
      "campusId": 1,
      "academicYear": "2025",
      "name": "2025级",
      "status": "ACTIVE"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/grades`

| Item | Details |
|---|---|
| Request data format | `GradeCreateDTO` JSON body |
| Request field names | `campusId`, `academicYear`, `name`, `status` |
| Request field attributes | `campusId` number required; `academicYear` string required; `name` string required; `status` string enum required |
| 请求中文说明 | 创建年级 |
| Response structure | `GradeVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 年级ID; `campusId` 所属校区ID; `academicYear` 入学年份或学年; `name` 年级名称; `status` 年级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 11,
    "campusId": 1,
    "academicYear": "2025",
    "name": "2025级",
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/grades/{id}`

| Item | Details |
|---|---|
| Request data format | `GradeUpdateDTO` JSON body |
| Request field names | `campusId`, `academicYear`, `name`, `status` |
| Request field attributes | `campusId` number required; `academicYear` string required; `name` string required; `status` string enum required |
| 请求中文说明 | 更新年级 |
| Response structure | `GradeVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 年级ID; `campusId` 所属校区ID; `academicYear` 入学年份或学年; `name` 年级名称; `status` 年级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 11,
    "campusId": 1,
    "academicYear": "2025",
    "name": "2025级",
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/grades/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改年级状态 |
| Response structure | `GradeVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 年级ID; `campusId` 所属校区ID; `academicYear` 入学年份或学年; `name` 年级名称; `status` 年级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 11,
    "campusId": 1,
    "academicYear": "2025",
    "name": "2025级",
    "status": "INACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/class-groups`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的班级列表 |
| Response structure | `List<ClassGroupVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 班级ID; `gradeId` 所属年级ID; `campusId` 所属校区ID; `name` 班级名称; `homeroomTeacherId` 班主任ID; `status` 班级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 21,
      "gradeId": 11,
      "campusId": 1,
      "name": "2025级1班",
      "homeroomTeacherId": 7,
      "status": "ACTIVE"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/class-groups`

| Item | Details |
|---|---|
| Request data format | `ClassGroupCreateDTO` JSON body |
| Request field names | `gradeId`, `campusId`, `name`, `homeroomTeacherId`, `status` |
| Request field attributes | `gradeId` number required; `campusId` number required; `name` string required; `homeroomTeacherId` number optional; `status` string enum required |
| 请求中文说明 | 创建班级 |
| Response structure | `ClassGroupVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 班级ID; `gradeId` 所属年级ID; `campusId` 所属校区ID; `name` 班级名称; `homeroomTeacherId` 班主任ID; `status` 班级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 21,
    "gradeId": 11,
    "campusId": 1,
    "name": "2025级1班",
    "homeroomTeacherId": 7,
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/class-groups/{id}`

| Item | Details |
|---|---|
| Request data format | `ClassGroupUpdateDTO` JSON body |
| Request field names | `gradeId`, `campusId`, `name`, `homeroomTeacherId`, `status` |
| Request field attributes | `gradeId` number required; `campusId` number required; `name` string required; `homeroomTeacherId` number optional; `status` string enum required |
| 请求中文说明 | 更新班级 |
| Response structure | `ClassGroupVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 班级ID; `gradeId` 所属年级ID; `campusId` 所属校区ID; `name` 班级名称; `homeroomTeacherId` 班主任ID; `status` 班级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 21,
    "gradeId": 11,
    "campusId": 1,
    "name": "2025级1班",
    "homeroomTeacherId": 7,
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/class-groups/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改班级状态 |
| Response structure | `ClassGroupVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 班级ID; `gradeId` 所属年级ID; `campusId` 所属校区ID; `name` 班级名称; `homeroomTeacherId` 班主任ID; `status` 班级状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 21,
    "gradeId": 11,
    "campusId": 1,
    "name": "2025级1班",
    "homeroomTeacherId": 7,
    "status": "INACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/teachers`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的教师列表 |
| Response structure | `List<TeacherVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 教师ID; `employeeNo` 工号; `name` 教师姓名; `campusId` 所属校区ID; `title` 教师职称; `department` 教研组/部门; `status` 教师状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 31,
      "employeeNo": "T2025001",
      "name": "李老师",
      "campusId": 1,
      "title": "讲师",
      "department": "商贸教研组",
      "status": "ACTIVE",
      "dingtalkUserId": "dt_1001"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/teachers`

| Item | Details |
|---|---|
| Request data format | `TeacherCreateDTO` JSON body |
| Request field names | `employeeNo`, `name`, `campusId`, `title`, `department`, `status`, `dingtalkUserId` |
| Request field attributes | `employeeNo` string required; `name` string required; `campusId` number required; `title` string optional; `department` string optional; `status` string enum required; `dingtalkUserId` string optional |
| 请求中文说明 | 创建教师 |
| Response structure | `TeacherVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 教师ID; `employeeNo` 工号; `name` 教师姓名; `campusId` 所属校区ID; `title` 教师职称; `department` 教研组/部门; `status` 教师状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 31,
    "employeeNo": "T2025001",
    "name": "李老师",
    "campusId": 1,
    "title": "讲师",
    "department": "商贸教研组",
    "status": "ACTIVE",
    "dingtalkUserId": "dt_1001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/teachers/{id}`

| Item | Details |
|---|---|
| Request data format | `TeacherUpdateDTO` JSON body |
| Request field names | `employeeNo`, `name`, `campusId`, `title`, `department`, `status`, `dingtalkUserId` |
| Request field attributes | `employeeNo` string required; `name` string required; `campusId` number required; `title` string optional; `department` string optional; `status` string enum required; `dingtalkUserId` string optional |
| 请求中文说明 | 更新教师 |
| Response structure | `TeacherVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 教师ID; `employeeNo` 工号; `name` 教师姓名; `campusId` 所属校区ID; `title` 教师职称; `department` 教研组/部门; `status` 教师状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 31,
    "employeeNo": "T2025001",
    "name": "李老师",
    "campusId": 1,
    "title": "讲师",
    "department": "商贸教研组",
    "status": "ACTIVE",
    "dingtalkUserId": "dt_1001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/teachers/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改教师状态 |
| Response structure | `TeacherVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 教师ID; `employeeNo` 工号; `name` 教师姓名; `campusId` 所属校区ID; `title` 教师职称; `department` 教研组/部门; `status` 教师状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 31,
    "employeeNo": "T2025001",
    "name": "李老师",
    "campusId": 1,
    "title": "讲师",
    "department": "商贸教研组",
    "status": "INACTIVE",
    "dingtalkUserId": "dt_1001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/students`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的学生列表 |
| Response structure | `List<StudentVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 学生ID; `studentNo` 学号; `name` 学生姓名; `campusId` 所属校区ID; `gradeId` 所属年级ID; `classGroupId` 所属班级ID; `status` 学生状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 51,
      "studentNo": "S2025001",
      "name": "王同学",
      "campusId": 1,
      "gradeId": 11,
      "classGroupId": 21,
      "status": "ACTIVE",
      "dingtalkUserId": "stu_dt_2001"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/students`

| Item | Details |
|---|---|
| Request data format | `StudentCreateDTO` JSON body |
| Request field names | `studentNo`, `name`, `campusId`, `gradeId`, `classGroupId`, `status`, `dingtalkUserId` |
| Request field attributes | `studentNo` string required; `name` string required; `campusId` number required; `gradeId` number required; `classGroupId` number required; `status` string enum required; `dingtalkUserId` string optional |
| 请求中文说明 | 创建学生 |
| Response structure | `StudentVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 学生ID; `studentNo` 学号; `name` 学生姓名; `campusId` 所属校区ID; `gradeId` 所属年级ID; `classGroupId` 所属班级ID; `status` 学生状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 51,
    "studentNo": "S2025001",
    "name": "王同学",
    "campusId": 1,
    "gradeId": 11,
    "classGroupId": 21,
    "status": "ACTIVE",
    "dingtalkUserId": "stu_dt_2001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/students/{id}`

| Item | Details |
|---|---|
| Request data format | `StudentUpdateDTO` JSON body |
| Request field names | `studentNo`, `name`, `campusId`, `gradeId`, `classGroupId`, `status`, `dingtalkUserId` |
| Request field attributes | `studentNo` string required; `name` string required; `campusId` number required; `gradeId` number required; `classGroupId` number required; `status` string enum required; `dingtalkUserId` string optional |
| 请求中文说明 | 更新学生 |
| Response structure | `StudentVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 学生ID; `studentNo` 学号; `name` 学生姓名; `campusId` 所属校区ID; `gradeId` 所属年级ID; `classGroupId` 所属班级ID; `status` 学生状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 51,
    "studentNo": "S2025001",
    "name": "王同学",
    "campusId": 1,
    "gradeId": 11,
    "classGroupId": 21,
    "status": "ACTIVE",
    "dingtalkUserId": "stu_dt_2001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/students/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改学生状态 |
| Response structure | `StudentVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 学生ID; `studentNo` 学号; `name` 学生姓名; `campusId` 所属校区ID; `gradeId` 所属年级ID; `classGroupId` 所属班级ID; `status` 学生状态; `dingtalkUserId` 钉钉账号ID |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 51,
    "studentNo": "S2025001",
    "name": "王同学",
    "campusId": 1,
    "gradeId": 11,
    "classGroupId": 21,
    "status": "INACTIVE",
    "dingtalkUserId": "stu_dt_2001"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/courses`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的课程列表 |
| Response structure | `List<CourseVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 课程ID; `code` 课程代码; `name` 课程名称; `credits` 学分; `assessmentMode` 考核方式; `status` 课程状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 71,
      "code": "BUS101",
      "name": "商务礼仪",
      "credits": 2.0,
      "assessmentMode": "EXAM",
      "status": "ACTIVE"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/courses`

| Item | Details |
|---|---|
| Request data format | `CourseCreateDTO` JSON body |
| Request field names | `code`, `name`, `credits`, `assessmentMode`, `status` |
| Request field attributes | `code` string required; `name` string required; `credits` number required; `assessmentMode` string optional; `status` string enum required |
| 请求中文说明 | 创建课程 |
| Response structure | `CourseVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 课程ID; `code` 课程代码; `name` 课程名称; `credits` 学分; `assessmentMode` 考核方式; `status` 课程状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 71,
    "code": "BUS101",
    "name": "商务礼仪",
    "credits": 2.0,
    "assessmentMode": "EXAM",
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/courses/{id}`

| Item | Details |
|---|---|
| Request data format | `CourseUpdateDTO` JSON body |
| Request field names | `code`, `name`, `credits`, `assessmentMode`, `status` |
| Request field attributes | `code` string required; `name` string required; `credits` number required; `assessmentMode` string optional; `status` string enum required |
| 请求中文说明 | 更新课程 |
| Response structure | `CourseVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 课程ID; `code` 课程代码; `name` 课程名称; `credits` 学分; `assessmentMode` 考核方式; `status` 课程状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 71,
    "code": "BUS101",
    "name": "商务礼仪",
    "credits": 2.0,
    "assessmentMode": "EXAM",
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/courses/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改课程状态 |
| Response structure | `CourseVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 课程ID; `code` 课程代码; `name` 课程名称; `credits` 学分; `assessmentMode` 考核方式; `status` 课程状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 71,
    "code": "BUS101",
    "name": "商务礼仪",
    "credits": 2.0,
    "assessmentMode": "EXAM",
    "status": "INACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/rooms`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查询当前操作者可见的场地列表 |
| Response structure | `List<RoomVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 场地ID; `campusId` 所属校区ID; `code` 场地编码; `name` 场地名称; `type` 场地类型; `capacity` 容量; `status` 场地状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 91,
      "campusId": 1,
      "code": "ROOM-101",
      "name": "多媒体教室101",
      "type": "MULTIMEDIA",
      "capacity": 60,
      "status": "ACTIVE"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/rooms`

| Item | Details |
|---|---|
| Request data format | `RoomCreateDTO` JSON body |
| Request field names | `campusId`, `code`, `name`, `type`, `capacity`, `status` |
| Request field attributes | `campusId` number required; `code` string required; `name` string required; `type` string optional; `capacity` number optional; `status` string enum required |
| 请求中文说明 | 创建场地 |
| Response structure | `RoomVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 场地ID; `campusId` 所属校区ID; `code` 场地编码; `name` 场地名称; `type` 场地类型; `capacity` 容量; `status` 场地状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 91,
    "campusId": 1,
    "code": "ROOM-101",
    "name": "多媒体教室101",
    "type": "MULTIMEDIA",
    "capacity": 60,
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PUT /api/v1/rooms/{id}`

| Item | Details |
|---|---|
| Request data format | `RoomUpdateDTO` JSON body |
| Request field names | `campusId`, `code`, `name`, `type`, `capacity`, `status` |
| Request field attributes | `campusId` number required; `code` string required; `name` string required; `type` string optional; `capacity` number optional; `status` string enum required |
| 请求中文说明 | 更新场地 |
| Response structure | `RoomVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 场地ID; `campusId` 所属校区ID; `code` 场地编码; `name` 场地名称; `type` 场地类型; `capacity` 容量; `status` 场地状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 91,
    "campusId": 1,
    "code": "ROOM-101",
    "name": "多媒体教室101",
    "type": "MULTIMEDIA",
    "capacity": 60,
    "status": "ACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `PATCH /api/v1/rooms/{id}/status`

| Item | Details |
|---|---|
| Request data format | `StatusUpdateDTO` JSON body |
| Request field names | `status` |
| Request field attributes | `status` string enum required |
| 请求中文说明 | 修改场地状态 |
| Response structure | `RoomVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 场地ID; `campusId` 所属校区ID; `code` 场地编码; `name` 场地名称; `type` 场地类型; `capacity` 容量; `status` 场地状态 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "id": 91,
    "campusId": 1,
    "code": "ROOM-101",
    "name": "多媒体教室101",
    "type": "MULTIMEDIA",
    "capacity": 60,
    "status": "INACTIVE"
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `POST /api/v1/base-data/import/{entityType}`

| Item | Details |
|---|---|
| Request data format | `BaseDataImportDTO` JSON body |
| Request field names | `entityType`, `templateName`, `sourceFileName`, `previewOnly`, `payload` |
| Request field attributes | `entityType` string required; `templateName` string required; `sourceFileName` string required; `previewOnly` boolean required; `payload` string required |
| 请求中文说明 | 导入基础数据 |
| Response structure | `BaseDataImportResultVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `batchId` 批次ID; `entityType` 数据实体类型; `totalRows` 总行数; `successRows` 成功行数; `failedRows` 失败行数; `rowResults` 行级结果列表 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "batchId": 101,
    "entityType": "campus",
    "totalRows": 3,
    "successRows": 2,
    "failedRows": 1,
    "rowResults": [
      { "rowNumber": 1, "success": true, "message": "OK", "recordKey": "MAIN" },
      { "rowNumber": 2, "success": false, "message": "校区编码重复", "recordKey": "NORTH" }
    ]
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/base-data/import/{batchId}`

| Item | Details |
|---|---|
| Request data format | Path parameter only |
| Request field names | `batchId` |
| Request field attributes | `batchId` number required |
| 请求中文说明 | 查询导入批次结果 |
| Response structure | `BaseDataImportResultVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `batchId` 批次ID; `entityType` 数据实体类型; `totalRows` 总行数; `successRows` 成功行数; `failedRows` 失败行数; `rowResults` 行级结果列表 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "batchId": 101,
    "entityType": "campus",
    "totalRows": 3,
    "successRows": 2,
    "failedRows": 1,
    "rowResults": [
      { "rowNumber": 1, "success": true, "message": "OK", "recordKey": "MAIN" },
      { "rowNumber": 2, "success": false, "message": "校区编码重复", "recordKey": "NORTH" }
    ]
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/base-data/export/{entityType}`

| Item | Details |
|---|---|
| Request data format | Path parameter only |
| Request field names | `entityType` |
| Request field attributes | `entityType` string required |
| 请求中文说明 | 导出基础数据 |
| Response structure | `BaseDataExportResponseVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `entityType` 数据实体类型; `fileName` 导出文件名; `contentType` 内容类型; `payload` 文件载荷 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "entityType": "campus",
    "fileName": "campus-template.csv",
    "contentType": "text/csv",
    "payload": "Y29kZSxuYW1lLHN0YXR1cyxsZWFkZXJOYW1lLHBob25lXG..."
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/audit-logs`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 查看审计日志 |
| Response structure | `List<AuditEventVO>` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `id` 审计ID; `actorId` 操作者ID; `actorRole` 操作者角色; `action` 操作动作; `resourceType` 资源类型; `resourceId` 资源ID; `beforeData` 变更前内容; `afterData` 变更后内容; `result` 操作结果; `createdAt` 创建时间 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": [
    {
      "id": 301,
      "actorId": "u1001",
      "actorRole": "ADMIN",
      "action": "IMPORT",
      "resourceType": "campus",
      "resourceId": "batch-101",
      "beforeData": null,
      "afterData": "{...}",
      "result": "SUCCESS",
      "createdAt": "2026-04-10T10:00:00+08:00"
    }
  ],
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```

### `GET /api/v1/security/context`

| Item | Details |
|---|---|
| Request data format | Headers only, no body |
| Request field names | None |
| Request field attributes | None |
| 请求中文说明 | 获取当前请求上下文 |
| Response structure | `SecurityContextVO` inside the standard envelope |
| Response data format | JSON |
| 响应字段说明 | `actorId` 操作者ID; `role` 角色; `campusId` 校区ID; `terminal` 终端; `visibleCampusIds` 可见校区ID列表 |

**Response JSON Example**
```json
{
  "code": 200,
  "data": {
    "actorId": "u1001",
    "role": "ADMIN",
    "campusId": "global",
    "terminal": "web",
    "visibleCampusIds": [1, 2, 3]
  },
  "message": "OK",
  "timestamp": "2026-04-10T10:00:00+08:00"
}
```


