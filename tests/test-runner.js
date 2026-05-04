(function () {
  const tests = [];

  function formatValue(value) {
    if (typeof value === "string") return `"${value}"`;
    return JSON.stringify(value);
  }

  function assert(condition, message = "Expected condition to be truthy") {
    if (!condition) {
      throw new Error(message);
    }
  }

  assert.equal = function (actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${formatValue(actual)} to equal ${formatValue(expected)}`);
    }
  };

  assert.notEqual = function (actual, expected, message) {
    if (actual === expected) {
      throw new Error(message || `Expected ${formatValue(actual)} not to equal ${formatValue(expected)}`);
    }
  };

  assert.deepEqual = function (actual, expected, message) {
    const actualJson = JSON.stringify(actual);
    const expectedJson = JSON.stringify(expected);

    if (actualJson !== expectedJson) {
      throw new Error(message || `Expected ${actualJson} to equal ${expectedJson}`);
    }
  };

  function test(name, callback) {
    tests.push({ name, callback });
  }

  async function runTests() {
    const resultsEl = document.querySelector("#test-results");
    const summaryEl = document.querySelector("#test-summary");
    const summaryPanel = document.querySelector(".summary");
    let passed = 0;

    resultsEl.innerHTML = "";
    summaryPanel.classList.remove("pass", "fail");

    for (const item of tests) {
      const row = document.createElement("article");
      row.className = "test-row";

      const badge = document.createElement("span");
      badge.className = "badge";

      const body = document.createElement("div");
      const title = document.createElement("div");
      title.className = "test-name";
      title.textContent = item.name;
      body.append(title);

      try {
        await item.callback(assert);
        passed += 1;
        row.classList.add("pass");
        badge.textContent = "PASS";
      } catch (error) {
        row.classList.add("fail");
        badge.textContent = "FAIL";

        const message = document.createElement("div");
        message.className = "test-message";
        message.textContent = error.message;
        body.append(message);

        if (error.stack) {
          const stack = document.createElement("div");
          stack.className = "test-stack";
          stack.textContent = error.stack;
          body.append(stack);
        }
      }

      row.append(badge, body);
      resultsEl.append(row);
    }

    const failed = tests.length - passed;
    summaryEl.textContent = `${passed}/${tests.length} tests passed${failed ? `, ${failed} failed` : ""}.`;
    summaryPanel.classList.add(failed ? "fail" : "pass");
  }

  window.test = test;
  window.runTests = runTests;
  window.addEventListener("load", runTests);
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#rerun-tests").addEventListener("click", runTests);
  });
})();
