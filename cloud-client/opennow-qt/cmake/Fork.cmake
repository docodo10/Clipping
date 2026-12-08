# Fork: everything this fork adds to the build. It is kept out of the lists
# OpenNOW maintains (QmlModule.cmake, Sources.cmake, Tests.cmake) so that
# taking their updates does not conflict with ours.

set_source_files_properties(qml/fork/NetworkDoctor.qml qml/fork/SessionBlackBox.qml
    PROPERTIES QT_QML_SINGLETON_TYPE TRUE)
qt_target_qml_sources(opennow-qt
    QML_FILES
        qml/fork/NetworkDoctor.qml
        qml/fork/NetworkDoctorPanel.qml
        qml/fork/SessionBlackBox.qml
        qml/fork/SessionBlackBoxCard.qml
        qml/fork/SessionBlackBoxPanel.qml
)

target_sources(opennow-qt PRIVATE
    src/acceptance/ForkAcceptance.cpp
    src/fork/FrameCadence.cpp
    src/fork/FrameCadence.h
)

if(BUILD_TESTING)
    # One fixture per feature: `--smoke-fork <Name>` runs
    # tests/Fork<Name>Acceptance.qml (see src/acceptance/ForkAcceptance.cpp).
    qt_add_resources(opennow-qt "fork-acceptance"
        PREFIX "/acceptance" BASE tests FILES
            tests/ForkNetworkDoctorAcceptance.qml
            tests/ForkSessionBlackBoxAcceptance.qml)
    foreach(width 960 1440)
        add_test(NAME "qml-fork-network-doctor-${width}"
            COMMAND opennow-qt --smoke-test --allow-multiple-instances --desktop
                --route settings-network --smoke-fork NetworkDoctor
                --smoke-width ${width} --reduced-motion)
        set_tests_properties("qml-fork-network-doctor-${width}" PROPERTIES
            ENVIRONMENT "QT_QPA_PLATFORM=offscreen" TIMEOUT 20)
        add_test(NAME "qml-fork-session-black-box-${width}"
            COMMAND opennow-qt --smoke-test --allow-multiple-instances --desktop
                --route settings-network --smoke-fork SessionBlackBox
                --smoke-width ${width} --reduced-motion)
        set_tests_properties("qml-fork-session-black-box-${width}" PROPERTIES
            ENVIRONMENT "QT_QPA_PLATFORM=offscreen" TIMEOUT 20)
    endforeach()
endif()
