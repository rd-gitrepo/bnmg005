package com.clemgithub.bnmg004.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.clemgithub.bnmg004.util.SQLUtil;

@RestController
@RequestMapping(path = "/rest/rdbms", produces = "application/json")
public class SQLUtilController {
  @Autowired SQLUtil sqlUtil;

  // @PreAuthorize("hasAccess('/rdbms/generatesqlscript')")
  @PostMapping(path = "/generatesqlscript", produces = "application/json")
  public ResponseEntity generateSQLScript() {
    return sqlUtil.generateSQLScript();
  }
}
