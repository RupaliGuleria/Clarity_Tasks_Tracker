package com.clarity.todo.api;

import com.clarity.todo.api.dto.TaskRequest;
import com.clarity.todo.api.dto.TaskResponse;
import com.clarity.todo.api.dto.TaskStatusUpdateRequest;
import com.clarity.todo.domain.Task;
import com.clarity.todo.domain.TaskStatus;
import com.clarity.todo.service.TaskService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
  private final TaskService service;

  public TaskController(TaskService service) {
    this.service = service;
  }

  @GetMapping
  public List<TaskResponse> listTasks(@RequestParam(value = "q", required = false) String query) {
    return service.listTasks(query).stream().map(TaskController::toResponse).toList();
  }

  @GetMapping("/{id}")
  public TaskResponse getTask(@PathVariable UUID id) {
    return toResponse(service.getTask(id));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public TaskResponse createTask(@Valid @RequestBody TaskRequest request) {
    Task created = service.createTask(toEntity(request));
    return toResponse(created);
  }

  @PutMapping("/{id}")
  public TaskResponse updateTask(@PathVariable UUID id, @Valid @RequestBody TaskRequest request) {
    Task updated = service.updateTask(id, toEntity(request));
    return toResponse(updated);
  }

  @PatchMapping("/{id}/status")
  public TaskResponse updateStatus(@PathVariable UUID id, @Valid @RequestBody TaskStatusUpdateRequest request) {
    TaskStatus status = request.getStatus();
    Task updated = service.updateStatus(id, status);
    return toResponse(updated);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteTask(@PathVariable UUID id) {
    service.deleteTask(id);
  }

  private static Task toEntity(TaskRequest request) {
    Task task = new Task();
    task.setTitle(request.getTitle());
    task.setDescription(request.getDescription());
    task.setPriority(request.getPriority());
    task.setStatus(request.getStatus());
    task.setDueDate(request.getDueDate());
    return task;
  }

  private static TaskResponse toResponse(Task task) {
    TaskResponse response = new TaskResponse();
    response.setId(task.getId());
    response.setTitle(task.getTitle());
    response.setDescription(task.getDescription());
    response.setStatus(task.getStatus());
    response.setPriority(task.getPriority());
    response.setDueDate(task.getDueDate());
    response.setCreatedAt(task.getCreatedAt());
    response.setUpdatedAt(task.getUpdatedAt());
    return response;
  }
}
