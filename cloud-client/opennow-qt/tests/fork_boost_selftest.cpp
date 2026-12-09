// Fork: checks the performance boost against the real system.
//
// The boost asks Windows for a higher priority (src/fork/PerformanceBoost.h).
// Only a Windows machine can tell whether Windows accepts, so this small
// program does it for real on itself, looks at what the system reports, and
// puts everything back. The build workflow runs it on a Windows machine.

#include "fork/PerformanceBoost.h"

#include <QCoreApplication>

#include <cstdio>
#include <cstdlib>

int main(int argc, char **argv)
{
    QCoreApplication application(argc, argv);
    QString report;
    const bool passed = ForkPerformanceBoost::selfTest(&report);
    std::printf("%s\n%s\n", qPrintable(report), passed ? "PASSED" : "FAILED");
    return passed ? EXIT_SUCCESS : EXIT_FAILURE;
}
