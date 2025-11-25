package com.clemgithub.bnmg004.cache.controller;

import com.vs.rappit.base.cache.AppCacheResolver;
import com.vs.rappit.base.logger.Logger;
import com.vs.rappit.base.logger.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path = "/rest/cache/", produces = "application/json")
public class CacheController {

  private static final Logger LOGGER = LoggerFactory.getLogger(CacheController.class);

  @Autowired private AppCacheResolver cacheResolver;

  @GetMapping("/flush/{cachename}")
  public ResponseEntity flush(@PathVariable("cachename") String cacheName) {
    LOGGER.info("Flushing cache: " + cacheName);
    cacheResolver.clearCacheByName(cacheName);
    return ResponseEntity.ok().build();
  }

  @GetMapping("/flushall")
  public ResponseEntity flushAll() {
    cacheResolver.flushAllCaches();
    return ResponseEntity.ok().build();
  }
}
