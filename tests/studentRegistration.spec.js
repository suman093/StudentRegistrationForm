const { test, expect } = require('@playwright/test');
const { PracticeFormPage } = require('../pages/PracticeFormPage');
const { studentData } = require('../test-data/studentData');

test.describe('Student Registration Form', () => {
  let formPage;

  test.beforeEach(async ({ page }) => {
    formPage = new PracticeFormPage(page);
    await formPage.goto();
  });

  test('Submit fails when mandatory fields are empty', async () => {
    await formPage.clickSubmit();

    expect(await formPage.isModalVisible()).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.firstNameInput)).toBeTruthy();
    expect(await formPage.isFieldInvalid(formPage.lastNameInput)).toBeTruthy();
    expect(await formPage.isFieldInvalid(formPage.mobileInput)).toBeTruthy();

    await formPage.fillFirstName(studentData.firstName);
    await formPage.fillLastName(studentData.lastName);
    await formPage.selectGender(studentData.gender);
    await formPage.fillMobile(studentData.mobile);

    expect(await formPage.isFieldInvalid(formPage.firstNameInput)).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.lastNameInput)).toBeFalsy();
    expect(await formPage.isFieldInvalid(formPage.mobileInput)).toBeFalsy();
  });

  test('End-to-end registration and confirmation modal', async () => {
    await formPage.fillFullForm(studentData);
    await formPage.clickSubmit();

    await expect(formPage.modal).toBeVisible();
    expect(await formPage.getModalTitleText()).toBe('Thanks for submitting the form');

    const tableData = await formPage.getModalTableData();

    expect(tableData['Student Name']).toBe(`${studentData.firstName} ${studentData.lastName}`);
    expect(tableData['Student Email']).toBe(studentData.email);
    expect(tableData['Gender']).toBe(studentData.gender);
    expect(tableData['Mobile']).toBe(studentData.mobile);
    expect(tableData['Date of Birth']).toBe(`${studentData.dobDay} ${studentData.dobMonth},${studentData.dobYear}`);
    expect(tableData['Subjects']).toBe(studentData.subjectSelection);
    expect(tableData['Hobbies']).toBe(studentData.hobby);
    expect(tableData['Picture']).toBe('sample-profile.png');
    expect(tableData['Address']).toBe(studentData.address);
    expect(tableData['State and City']).toBe(`${studentData.state} ${studentData.city}`);

    await formPage.closeModal();
    expect(await formPage.isModalVisible()).toBeFalsy();
  });
});
