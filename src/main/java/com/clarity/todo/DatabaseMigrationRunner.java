package com.clarity.todo;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseMigrationRunner implements CommandLineRunner {
  private static final Logger logger = LoggerFactory.getLogger(DatabaseMigrationRunner.class);
  private final JdbcTemplate jdbcTemplate;

  public DatabaseMigrationRunner(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @Override
  public void run(String... args) {
    try {
      dropStatusCheckConstraints();
      jdbcTemplate.execute("alter table tasks alter column status varchar(20)");
      int updated = jdbcTemplate.update(
          "update tasks set status='IN_PROGRESS' where status='PENDING'");
      if (updated > 0) {
        logger.info("Migrated {} tasks from PENDING to IN_PROGRESS", updated);
      }
    } catch (Exception ex) {
      logger.warn("Database migration skipped or failed: {}", ex.getMessage());
    }
  }

  private void dropStatusCheckConstraints() {
    List<String> constraints = jdbcTemplate.query(
        "select constraint_name, check_expression from information_schema.check_constraints where table_name = 'TASKS'",
        (rs, rowNum) -> rs.getString("CONSTRAINT_NAME") + "::" + rs.getString("CHECK_EXPRESSION"));

    for (String item : constraints) {
      String[] parts = item.split("::", 2);
      String name = parts[0];
      String expression = parts.length > 1 ? parts[1] : "";
      if (expression != null && expression.toUpperCase().contains("STATUS")) {
        jdbcTemplate.execute("alter table tasks drop constraint " + name);
        logger.info("Dropped constraint {}", name);
      }
    }
  }
}
